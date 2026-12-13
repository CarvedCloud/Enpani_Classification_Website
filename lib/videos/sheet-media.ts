import "server-only";

import { nameHash } from "@/lib/collections/collection-names";
import {
  takeStatusFlags,
  takeTrailingGroup,
} from "@/lib/collections/status-flags";
import type { GoogleSheetValues } from "@/lib/data/mappers/google-sheet-values";
import type { ImportedAudio } from "@/lib/domain/audio";
import {
  mediaKey,
  mediaMappingKey,
  readMediaReferences,
} from "./media-references";
import {
  httpsUrl,
  readMediaHeadings,
  sheetMediaStart,
  videoSource,
  type VideoSource,
} from "./sheet-videos";

type MediaSource =
  | VideoSource
  | {
      kind: "image" | "external" | "instagram" | "unavailable";
      url?: string;
      embed?: string;
      portrait?: boolean;
    };
export type MediaAsset = MediaSource & {
  id: string;
  title: string;
  thumbnail?: string;
};

export type MediaItem = {
  slug: string;
  name: string;
  title: string;
  subtitle?: string;
  description?: string;
  featured: boolean;
  hidden: boolean;
  thumbnail?: string;
  assets: MediaAsset[];
  related: string[];
  audioIds: string[];
};

export type MediaGroup = MediaItem & { subgroups: MediaItem[] };
export type SheetMedia = { modern: boolean; groups: MediaGroup[] };

const flags = ["hidden", "featured"] as const;
type Status = "regular" | "featured" | "hidden";

function status(value: string) {
  const parsed = takeStatusFlags(value, flags);
  const state: Status =
    parsed.issue || parsed.flags.has("hidden")
      ? "hidden"
      : parsed.flags.has("featured")
        ? "featured"
        : "regular";
  return { ...parsed, state, key: mediaKey(parsed.text) };
}

function slug(key: string) {
  const readable = key
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 65);
  return `${readable || "media"}-${nameHash(key)}`;
}

function cells(value: string) {
  return value
    .split(/\s*(?:,|\r?\n)\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function assetSource(value: string): MediaSource {
  const video = videoSource(value);
  if (video) return video;
  const url = httpsUrl(value);
  if (!url) return { kind: "unavailable" };
  if (/\.(?:avif|gif|jpe?g|png|webp|svg|bmp|ico)$/i.test(url.pathname))
    return { kind: "image", url: url.href };
  if (["instagram.com", "www.instagram.com"].includes(url.hostname)) {
    const post = url.pathname.match(/^\/(reel|reels|p|tv)\/([\w-]+)\/?$/i);
    if (post) {
      const kind = post[1] === "reels" ? "reel" : post[1];
      return {
        kind: "instagram",
        url: url.href,
        embed: `https://www.instagram.com/${kind}/${post[2]}/embed/`,
        portrait: kind === "reel",
      };
    }
  }
  return { kind: "external", url: url.href };
}

function newItem(key: string, name: string, title = name): MediaItem {
  return {
    slug: slug(key),
    name,
    title,
    featured: false,
    hidden: false,
    assets: [],
    related: [],
    audioIds: [],
  };
}

export function readSheetMedia(
  values: GoogleSheetValues,
  mainTable: GoogleSheetValues,
  audios: readonly Pick<ImportedAudio, "sourceRow" | "id">[],
  warn = console.warn,
): SheetMedia {
  const headings = readMediaHeadings(values, warn);
  if (!headings) return { modern: false, groups: [] };
  const { hasSubgroup: modern, relatedIndex } = headings;
  const mappings = modern
    ? readMediaReferences(mainTable, audios, warn)
    : undefined;
  const groups = new Map<
    string,
    {
      group: MediaGroup;
      state: Status;
      conflict: boolean;
      subgroups: Map<string, MediaItem>;
      legacyRows: { item: MediaItem; rowStatus: Status }[];
    }
  >();

  for (const [index, source] of values.slice(1).entries()) {
    const value = (offset: number) =>
      String(source[sheetMediaStart + offset] ?? "").trim();
    const groupStatus = status(value(3));
    const subStatus = status(modern ? value(4) : "");
    if (!groupStatus.key) continue;
    if (groupStatus.issue || subStatus.issue)
      warn(
        `[enpani-sync] Media status conflict or malformed marker at Group Headings row ${index + 2}; affected content withheld.`,
      );
    let entry = groups.get(groupStatus.key);
    if (!entry) {
      entry = {
        group: { ...newItem(groupStatus.key, groupStatus.text), subgroups: [] },
        subgroups: new Map(),
        state: groupStatus.state,
        conflict: false,
        legacyRows: [],
      };
      groups.set(groupStatus.key, entry);
    } else if (modern && groupStatus.state !== entry.state && !entry.conflict) {
      warn(
        `[enpani-sync] Conflicting Media Group statuses at Group Headings row ${index + 2}; group withheld.`,
      );
      entry.conflict = true;
      entry.group.hidden = true;
    }
    const group = entry.group;
    if (modern) {
      group.hidden ||= groupStatus.state === "hidden";
      group.featured ||= groupStatus.state === "featured";
    }
    // A marker without a subgroup name must never fall through as public
    // group-level media. Still apply that row's group-level status above.
    if (modern && !subStatus.key && subStatus.flags.size) {
      warn(
        `[enpani-sync] Unnamed Media Subgroup status at Group Headings row ${index + 2}; row withheld.`,
      );
      continue;
    }
    const [heading, description] = takeTrailingGroup(value(0), "[", "]");
    const [title, subtitle] = takeTrailingGroup(heading, "(", ")");
    let item: MediaItem = group;
    if (subStatus.key) {
      let subgroup = entry.subgroups.get(subStatus.key);
      if (!subgroup) {
        subgroup = newItem(
          subStatus.key,
          subStatus.text,
          title || subStatus.text,
        );
        subgroup.audioIds = [
          ...(mappings?.get(mediaMappingKey(groupStatus.key, subStatus.key)) ??
            []),
        ];
        entry.subgroups.set(subStatus.key, subgroup);
        group.subgroups.push(subgroup);
      }
      subgroup.featured ||= subStatus.state === "featured";
      subgroup.hidden ||= subStatus.state === "hidden";
      item = subgroup;
    } else if (!modern) {
      // Legacy status is per video, not a single flag repeated on all group rows.
      item = newItem(`${groupStatus.key}-${index}`, title || group.title);
      entry.legacyRows.push({ item, rowStatus: groupStatus.state });
    }
    item.subtitle ??= subtitle;
    item.description ??= description;
    const thumbnail = httpsUrl(value(2))?.href;
    item.thumbnail ??= thumbnail;
    const urls = cells(value(1));
    for (const [assetIndex, url] of urls.entries()) {
      item.assets.push({
        ...assetSource(url),
        id: `${item.slug}-${index}-${assetIndex}`,
        title:
          (title || item.title) +
          (urls.length > 1 ? ` · ${assetIndex + 1}` : ""),
        thumbnail,
      });
    }
    if (relatedIndex >= 0)
      item.related = [
        ...new Set([...item.related, ...cells(value(relatedIndex))]),
      ];
  }

  return {
    modern,
    groups: [...groups.values()].flatMap(({ group, legacyRows }) => {
      if (modern) return [group];
      const available = legacyRows.filter((row) => row.item.assets.length);
      if (!available.length) return [];
      const publicRows = available.filter((row) => row.rowStatus !== "hidden");
      const display = publicRows.length ? publicRows : available;
      group.hidden = !publicRows.length;
      group.featured = publicRows.some((row) => row.rowStatus === "featured");
      group.assets = display.flatMap(({ item }) => item.assets);
      group.related = [...new Set(display.flatMap(({ item }) => item.related))];
      group.thumbnail = display.find(({ item }) => item.thumbnail)?.item
        .thumbnail;
      return [group];
    }),
  };
}

export function publicMediaGroups(groups: readonly MediaGroup[]) {
  return groups
    .filter((group) => !group.hidden)
    .map((group) => ({
      ...group,
      subgroups: group.subgroups.filter((subgroup) => !subgroup.hidden),
    }));
}

export function previewMediaGroups(groups: readonly MediaGroup[]) {
  return groups
    .filter(
      (group) => group.hidden || group.subgroups.some((part) => part.hidden),
    )
    .map((group) => ({
      ...group,
      subgroups: group.hidden
        ? group.subgroups
        : group.subgroups.filter((part) => part.hidden),
    }));
}

export function locateMedia(
  groups: readonly MediaGroup[],
  groupSlug: string,
  subgroupSlug?: string,
) {
  const group = groups.find((entry) => entry.slug === groupSlug);
  const item = subgroupSlug
    ? group?.subgroups.find(({ slug }) => slug === subgroupSlug)
    : group;
  return group && item ? { group, item, isGroup: !subgroupSlug } : undefined;
}

export function mediaHref(
  group: MediaGroup,
  item: MediaItem = group,
  preview = false,
) {
  return `${preview ? "/private-preview/media" : "/watch-discover"}/${group.slug}${item === group ? "" : `/${item.slug}`}` as const;
}

export function featuredMedia(groups: readonly MediaGroup[]) {
  return groups.flatMap((group) => [
    ...(group.featured ? [{ group, item: group as MediaItem }] : []),
    ...group.subgroups
      .filter((item) => item.featured)
      .map((item) => ({ group, item })),
  ]);
}

export function mediaIntroduction(groups: readonly MediaGroup[]) {
  for (const group of groups) {
    const named = group.subgroups.find(
      (item) =>
        mediaKey(item.name) === "library introduction" && item.assets.length,
    );
    if (named) return named;
    if (mediaKey(group.name) === "library introduction")
      return [group, ...group.subgroups].find((item) => item.assets.length);
  }
}
