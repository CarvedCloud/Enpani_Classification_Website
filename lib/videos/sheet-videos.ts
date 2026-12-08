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
const groupKey = (value: string) =>
  value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

export function readSheetVideos(values: GoogleSheetValues): SheetVideo[] {
  const [header = [], ...rows] = values;
  const fixedStart = 50; // AY. Never confuse AZ with the existing featured-audio Video Link.
  const actual = columns.map((_, i) =>
    groupKey(String(header[fixedStart + i] ?? "")),
  );
  if (actual.every((v) => !v)) return []; // older snapshots and fixtures
  if (!columns.every((heading, i) => groupKey(heading) === actual[i]))
    throw new Error(
      "Unexpected AY–BC video headings; keeping the previous snapshot.",
    );
  return rows.flatMap((row, index) => {
    const [detail, link, thumb, grouping, related] = columns.map((_, i) =>
      String(row[fixedStart + i] ?? "").trim(),
    );
    if (!detail || !link || !grouping) return [];
    const video = videoSource(link);
    if (!video) return [];
    const {
      text: group,
      flags,
      issue,
    } = takeStatusFlags(grouping, ["hidden", "featured"]);
    if (issue)
      console.warn(
        "[enpani-sync] Video status conflict or malformed flag at Group Headings row",
        index + 2,
      );
    if (!group) return [];
    const [heading, description] = takeTrailingGroup(detail, "[", "]");
    const [title, subtitle] = takeTrailingGroup(heading, "(", ")");
    const hidden = issue || flags.has("hidden");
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
        featured: !hidden && flags.has("featured"),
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
