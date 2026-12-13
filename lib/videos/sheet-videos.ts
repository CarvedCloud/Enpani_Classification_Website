import { getYouTubeEmbedUrl } from "@/lib/audio/source-utils";
import { nameHash } from "@/lib/collections/collection-names";
import {
  takeStatusFlags,
  takeTrailingGroup,
} from "@/lib/collections/status-flags";
import type { GoogleSheetValues } from "@/lib/data/mappers/google-sheet-values";

export type VideoSource = {
  kind: "youtube" | "vimeo" | "mp4";
  url: string;
  embed?: string;
  portrait?: boolean;
};
export type SheetVideo = {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  video: VideoSource;
  thumbnail?: string;
  group: string;
  groupKey: string;
  featured: boolean;
  hidden: boolean;
  related?: string;
};

export function httpsUrl(value?: string) {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && !url.username && !url.password
      ? url
      : undefined;
  } catch {
    return undefined;
  }
}

export function videoSource(value: string): VideoSource | undefined {
  const url = httpsUrl(value);
  if (!url) return;
  const embed = getYouTubeEmbedUrl({
    id: "sheet-video",
    kind: "youtube",
    url: url.href,
  });
  if (embed)
    return {
      kind: "youtube",
      url: url.href,
      embed,
      portrait: url.pathname.startsWith("/shorts/"),
    };
  if (
    ["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(url.hostname)
  ) {
    const match = url.pathname.match(
      /^\/(?:video\/)?(\d+)(?:\/([a-z0-9]+))?\/?$/i,
    );
    if (!match) return;
    const vimeo = new URL("https://player.vimeo.com/video/" + match[1]);
    const hash = match[2] ?? url.searchParams.get("h");
    if (hash && /^[a-z0-9]+$/i.test(hash)) vimeo.searchParams.set("h", hash);
    return { kind: "vimeo", url: url.href, embed: vimeo.href };
  }
  if (/\.mp4$/i.test(url.pathname)) return { kind: "mp4", url: url.href };
}

const columns = [
  "Video Details",
  "Video Link",
  "Video Thumbnail",
  "Video Group",
  "Related Content Link",
];
const mediaColumns = [
  "Media Description",
  "Media Links",
  "Media Thumbnail",
  "Media Group",
];
const groupKey = (value: string) =>
  value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

export const sheetMediaStart = 50; // AY. AZ is not the featured-audio Video Link.

export function readMediaHeadings(
  values: GoogleSheetValues,
  warn = console.warn,
) {
  const [header = []] = values;
  const actual = Array.from({ length: 6 }, (_, i) =>
    groupKey(String(header[sheetMediaStart + i] ?? "")),
  );
  if (actual.every((v) => !v)) return;
  const validCore = mediaColumns.every(
    (heading, i) =>
      actual[i] === groupKey(heading) || actual[i] === groupKey(columns[i]!),
  );
  const hasSubgroup = ["media subgroup", "media subrgroup"].includes(
    actual[4]!,
  );
  const relatedHeader = groupKey(columns[4]!);
  const relatedIndex =
    actual[5] === relatedHeader ? 5 : actual[4] === relatedHeader ? 4 : -1;
  if (
    !validCore ||
    (actual[4] && !hasSubgroup && actual[4] !== relatedHeader)
  ) {
    warn(
      "[enpani-sync] Unrecognized AY–BD media headings; omitting ambiguous media without blocking catalogue import.",
    );
    return;
  }
  if (actual[4] === "media subrgroup")
    warn(
      "[enpani-sync] BC is spelled Media Subrgroup; recognized as Media Subgroup.",
    );
  return { hasSubgroup, relatedIndex };
}

export function readSheetVideos(values: GoogleSheetValues): SheetVideo[] {
  const layout = readMediaHeadings(values);
  if (!layout) return [];
  const { hasSubgroup, relatedIndex } = layout;
  const rows = values.slice(1);
  const fixedStart = sheetMediaStart;
  const statuses = rows.map((row) =>
    takeStatusFlags(String(row[fixedStart + 3] ?? ""), ["hidden", "featured"]),
  );
  const groups = new Map<string, Set<string>>();
  if (hasSubgroup)
    for (const status of statuses) {
      if (!status.text) continue;
      const key = groupKey(status.text);
      const states = groups.get(key) ?? new Set<string>();
      states.add(
        status.issue || status.flags.has("hidden")
          ? "hidden"
          : status.flags.has("featured")
            ? "featured"
            : "regular",
      );
      groups.set(key, states);
    }
  if ([...groups.values()].some((states) => states.size > 1))
    console.warn(
      "[enpani-sync] Inconsistent media group flags; affected groups withheld.",
    );
  const hiddenSubgroups = new Set(
    rows.flatMap((row, i) => {
      if (!hasSubgroup) return [];
      const subgroup = takeStatusFlags(String(row[fixedStart + 4] ?? ""), [
        "hidden",
        "featured",
      ]);
      return subgroup.issue || subgroup.flags.has("hidden")
        ? [groupKey(statuses[i]!.text) + "\0" + groupKey(subgroup.text)]
        : [];
    }),
  );
  return rows.flatMap((row, index) => {
    const [detail, link, thumb, grouping] = mediaColumns.map((_, i) =>
      String(row[fixedStart + i] ?? "").trim(),
    );
    const related =
      relatedIndex >= 0
        ? String(row[fixedStart + relatedIndex] ?? "").trim()
        : "";
    if (!detail || !link || !grouping) return [];
    const video = videoSource(link);
    if (!video) return [];
    const { text: group, flags, issue } = statuses[index]!;
    if (issue)
      console.warn(
        "[enpani-sync] Video status conflict or malformed flag at Group Headings row",
        index + 2,
      );
    if (!group) return [];
    const [heading, description] = takeTrailingGroup(detail, "[", "]");
    const [title, subtitle] = takeTrailingGroup(heading, "(", ")");
    const subgroup = takeStatusFlags(String(row[fixedStart + 4] ?? ""), [
      "hidden",
      "featured",
    ]);
    const groupStates = groups.get(groupKey(group));
    const hidden =
      issue ||
      flags.has("hidden") ||
      (groupStates?.size ?? 0) > 1 ||
      hiddenSubgroups.has(groupKey(group) + "\0" + groupKey(subgroup.text));
    return [
      {
        id: "video-" + nameHash(detail + "\0" + video.url) + "-" + (index + 2),
        title,
        subtitle,
        description,
        video,
        thumbnail: httpsUrl(thumb)?.href,
        group,
        groupKey: groupKey(group),
        hidden,
        featured:
          !hidden &&
          (flags.has("featured") ||
            (hasSubgroup && subgroup.flags.has("featured"))),
        related: related || undefined,
      },
    ];
  });
}

export function groupVideos(videos: readonly SheetVideo[]) {
  const groups = new Map<
    string,
    { key: string; name: string; videos: SheetVideo[] }
  >();
  for (const video of videos) {
    let group = groups.get(video.groupKey);
    if (!group) {
      group = { key: video.groupKey, name: video.group, videos: [] };
      groups.set(video.groupKey, group);
    }
    group.videos.push(video);
  }
  return [...groups.values()];
}

export function introductionVideo(videos: readonly SheetVideo[]) {
  return videos.find(
    (video) => !video.hidden && video.groupKey === "library introduction",
  );
}
