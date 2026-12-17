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
  aspectRatio?: number;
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
  relatedTopics?: { href: string; label: string }[];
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
export const individualMediaFlags = [
  "hidden",
  "featured",
  "introductory",
] as const;
export const subgroupMediaFlags = ["hidden", "featured", "sequential"] as const;
export const splitMediaUrls = (value: string) =>
  value
    .split(/\r?\n|,(?=\s*(?:https?:\/\/|\/(?!\/)))/i)
    .map((link) => link.trim())
    .filter(Boolean);

export const splitRelatedContentLinks = (value: string) =>
  value.split(/\r?\n/).flatMap((line) => {
    const entry = line.trim();
    if (!entry) return [];
    // A titled entry occupies a whole line; commas can occur in either field.
    return entry.includes("|") ? [entry] : splitMediaUrls(entry);
  });

export function readMediaHeadings(
  values: GoogleSheetValues,
  warn = console.warn,
) {
  const [header = []] = values;
  const headings = header.map((value) => groupKey(String(value ?? "")));
  const find = (name: string) =>
    headings.indexOf(groupKey(name), sheetMediaStart);
  const columnsByName = mediaColumns.map((name, i) => {
    const index = find(name);
    return index < 0 ? find(columns[i]!) : index;
  });
  if (
    columnsByName.every((i) => i < 0) &&
    !headings.slice(sheetMediaStart, 56).some(Boolean)
  )
    return;
  const subgroup = find("Media Subgroup");
  const subgroupIndex = subgroup < 0 ? find("Media Subrgroup") : subgroup;
  const hasSubgroup = subgroupIndex >= 0;
  const relatedIndex = find("Related Content Link");
  const bc = headings[sheetMediaStart + 4];
  if (
    columnsByName.some((i) => i < 0) ||
    (bc &&
      !hasSubgroup &&
      bc !== "related content link" &&
      !columnsByName.includes(sheetMediaStart + 4))
  ) {
    warn(
      "[enpani-sync] Unrecognized AY–BD media headings; omitting ambiguous media without blocking catalogue import.",
    );
    return;
  }
  if (subgroupIndex >= 0 && subgroup < 0)
    warn(
      "[enpani-sync] BC is spelled Media Subrgroup; recognized as Media Subgroup.",
    );
  return { hasSubgroup, relatedIndex, subgroupIndex, columns: columnsByName };
}

export function readSheetVideos(values: GoogleSheetValues): SheetVideo[] {
  const layout = readMediaHeadings(values);
  if (!layout) return [];
  const {
    hasSubgroup,
    relatedIndex,
    subgroupIndex,
    columns: positions,
  } = layout;
  const rows = values.slice(1);
  const statuses = rows.map((row) =>
    takeStatusFlags(String(row[positions[3]!] ?? ""), ["hidden", "featured"]),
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
  if (
    [...groups.values()].some(
      (states) => states.has("hidden") && states.size > 1,
    )
  )
    console.warn(
      "[enpani-sync] Inconsistent media group flags; affected groups withheld.",
    );
  const hiddenSubgroups = new Set(
    rows.flatMap((row, i) => {
      if (!hasSubgroup) return [];
      const subgroup = takeStatusFlags(
        String(row[subgroupIndex] ?? ""),
        subgroupMediaFlags,
      );
      return subgroup.malformed || subgroup.flags.has("hidden")
        ? [groupKey(statuses[i]!.text) + "\0" + groupKey(subgroup.text)]
        : [];
    }),
  );
  return rows.flatMap((row, index) => {
    const [detail, link, thumb, grouping] = positions.map((i) =>
      String(row[i] ?? "").trim(),
    );
    const related =
      relatedIndex >= 0 ? String(row[relatedIndex] ?? "").trim() : "";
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
    const individual = takeStatusFlags(detail, individualMediaFlags);
    const [heading, description] = takeTrailingGroup(individual.text, "[", "]");
    const [title, subtitle] = takeTrailingGroup(heading, "(", ")");
    const subgroup = takeStatusFlags(
      String(row[subgroupIndex] ?? ""),
      subgroupMediaFlags,
    );
    const groupStates = groups.get(groupKey(group));
    const hidden =
      issue ||
      flags.has("hidden") ||
      individual.malformed ||
      individual.flags.has("hidden") ||
      groupStates?.has("hidden") ||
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
          (individual.flags.has("featured") ||
            flags.has("featured") ||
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
