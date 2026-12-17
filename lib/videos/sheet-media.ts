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
  individualMediaFlags,
  subgroupMediaFlags,
  splitMediaUrls,
  splitRelatedContentLinks,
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
  subtitle?: string;
  description?: string;
  featured?: boolean;
  introductory?: boolean;
  sourceOrder?: number;
  aboutIntroduction?: boolean;
};

export type MediaItem = {
  slug: string;
  aliases?: string[];
  name: string;
  title: string;
  subtitle?: string;
  description?: string;
  featured: boolean;
  sequential: boolean;
  hidden: boolean;
  thumbnail?: string;
  assets: MediaAsset[];
  related: string[];
  relatedTopics?: { href: string; label: string }[];
  audioIds: string[];
  primaryAudioIds: string[];
};

export type MediaGroup = MediaItem & { subgroups: MediaItem[] };
export type SheetMedia = { modern: boolean; groups: MediaGroup[] };

const flags = ["hidden", "featured"] as const;
type Status = "regular" | "featured" | "hidden";

function status(value: string, subgroup = false) {
  const parsed = takeStatusFlags(value, subgroup ? subgroupMediaFlags : flags);
  const state: Status =
    parsed.malformed || parsed.flags.has("hidden")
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
    sequential: false,
    hidden: false,
    assets: [],
    related: [],
    audioIds: [],
    primaryAudioIds: [],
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
  const {
    hasSubgroup: modern,
    relatedIndex,
    subgroupIndex,
    columns,
  } = headings;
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
      subgroupStates: Map<string, boolean>;
      subgroupConflicts: Set<string>;
      legacyRows: { item: MediaItem; rowStatus: Status }[];
    }
  >();

  for (const [index, source] of values.slice(1).entries()) {
    const value = (offset: number) =>
      String(source[columns[offset] ?? -1] ?? "").trim();
    const groupStatus = status(value(3));
    const subStatus = status(String(source[subgroupIndex] ?? ""), true);
    if (!groupStatus.key) continue;
    if (groupStatus.malformed || subStatus.malformed)
      warn(
        `[enpani-sync] Media status conflict or malformed marker at Group Headings row ${index + 2}; affected content withheld.`,
      );
    let entry = groups.get(groupStatus.key);
    if (!entry) {
      entry = {
        group: { ...newItem(groupStatus.key, groupStatus.text), subgroups: [] },
        subgroups: new Map(),
        subgroupStates: new Map(),
        subgroupConflicts: new Set(),
        state: groupStatus.state,
        conflict: false,
        legacyRows: [],
      };
      groups.set(groupStatus.key, entry);
    } else if (modern && groupStatus.state !== entry.state && !entry.conflict) {
      entry.conflict = true;
      const visibilityConflict =
        (groupStatus.state === "hidden") !== (entry.state === "hidden");
      warn(
        `[enpani-sync] Conflicting Media Group statuses at Group Headings row ${index + 2}; ${visibilityConflict ? "group withheld" : "using the explicit featured marker"}.`,
      );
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
    const individual = takeStatusFlags(value(0), individualMediaFlags);
    const rowHidden = individual.malformed || individual.flags.has("hidden");
    const [heading, description] = takeTrailingGroup(
      rowHidden ? "" : individual.text,
      "[",
      "]",
    );
    // The established explicit subtitle format is Title (Subtitle) [Description].
    // Without a description, preserve a trailing parenthetical as part of the title.
    const [title, subtitle] = description
      ? takeTrailingGroup(heading, "(", ")")
      : [heading];
    let item: MediaItem = group;
    if (subStatus.key) {
      let subgroup = entry.subgroups.get(subStatus.key);
      if (!subgroup) {
        subgroup = newItem(
          subStatus.key,
          subStatus.text,
          title || subStatus.text,
        );
        const matches = mappings?.get(
          mediaMappingKey(groupStatus.key, subStatus.key),
        );
        subgroup.audioIds = matches ? [...matches.keys()] : [];
        subgroup.primaryAudioIds = matches
          ? [...matches].flatMap(([id, primary]) => (primary ? [id] : []))
          : [];
        entry.subgroups.set(subStatus.key, subgroup);
        group.subgroups.push(subgroup);
        entry.subgroupStates.set(subStatus.key, subStatus.state === "hidden");
      } else if (
        (subStatus.state === "hidden") !==
          entry.subgroupStates.get(subStatus.key) &&
        !entry.subgroupConflicts.has(subStatus.key)
      ) {
        entry.subgroupConflicts.add(subStatus.key);
        warn(
          `[enpani-sync] Conflicting Media Subgroup visibility at Group Headings row ${index + 2}; subgroup withheld.`,
        );
      }
      const previousKey = mediaKey(
        takeStatusFlags(String(source[subgroupIndex] ?? ""), flags).text,
      );
      if (previousKey && previousKey !== subStatus.key) {
        const previousSlug = slug(previousKey);
        subgroup.aliases = [
          ...new Set([...(subgroup.aliases ?? []), previousSlug]),
        ];
      }
      subgroup.featured ||= subStatus.state === "featured";
      subgroup.sequential ||= subStatus.flags.has("sequential");
      subgroup.hidden ||= subStatus.state === "hidden";
      item = subgroup;
    } else if (!modern) {
      // Legacy status is per video, not a single flag repeated on all group rows.
      item = newItem(`${groupStatus.key}-${index}`, title || group.title);
      entry.legacyRows.push({ item, rowStatus: groupStatus.state });
    }
    if (rowHidden) continue;
    item.subtitle ??= subtitle;
    item.description ??= description;
    const thumbnail = httpsUrl(value(2))?.href;
    item.thumbnail ??= thumbnail;
    const urls = splitMediaUrls(value(1));
    const related = splitRelatedContentLinks(
      String(source[relatedIndex] ?? ""),
    );
    for (const [assetIndex, url] of urls.entries()) {
      item.assets.push({
        ...assetSource(url),
        id: `${item.slug}-${index}-${assetIndex}`,
        title:
          (title || item.title) +
          (urls.length > 1 ? ` · ${assetIndex + 1}` : ""),
        thumbnail,
        subtitle,
        description,
        featured: individual.flags.has("featured"),
        introductory: individual.flags.has("introductory"),
        sourceOrder: index,
        aboutIntroduction:
          individual.flags.has("introductory") &&
          related.some((link) => /^\/about\/?$/.test(link)),
      });
    }
    if (relatedIndex >= 0)
      item.related = [...new Set([...item.related, ...related])];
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

export function locateMedia(
  groups: readonly MediaGroup[],
  groupSlug: string,
  subgroupSlug?: string,
) {
  const group = groups.find((entry) => entry.slug === groupSlug);
  if (!group && !subgroupSlug && groupSlug === slug(legacyAboutName)) {
    const moved = getAboutMedia(groups);
    if (moved)
      return {
        group: moved.group,
        item: moved.item,
        isGroup: moved.group === moved.item,
      };
  }
  const item = subgroupSlug
    ? (group?.subgroups.find(({ slug }) => slug === subgroupSlug) ??
      group?.subgroups.find(({ aliases }) => aliases?.includes(subgroupSlug)))
    : group;
  return group && item ? { group, item, isGroup: !subgroupSlug } : undefined;
}

export function mediaHref(group: MediaGroup, item: MediaItem = group) {
  return `/watch-discover/${group.slug}${item === group ? "" : `/${item.slug}`}` as const;
}

export function featuredMedia(groups: readonly MediaGroup[]) {
  return groups.flatMap((group) => [
    ...(group.featured ? [{ group, item: group as MediaItem }] : []),
    ...group.subgroups
      .filter((item) => item.featured)
      .map((item) => ({ group, item })),
  ]);
}

export function itemIsNew(item: MediaItem) {
  return (
    !item.hidden &&
    (item.featured || item.assets.some((asset) => asset.featured))
  );
}

export function groupIsNew(group: MediaGroup) {
  return !group.hidden && (itemIsNew(group) || group.subgroups.some(itemIsNew));
}

export const assetKey = (asset: MediaAsset) =>
  asset.embed ?? asset.url ?? asset.id;

export function uniqueMediaAssets(assets: readonly MediaAsset[]) {
  const unique = new Map<string, MediaAsset>();
  for (const asset of assets)
    if (!unique.has(assetKey(asset))) unique.set(assetKey(asset), asset);
  return [...unique.values()];
}

function orderedMedia(
  group: MediaGroup,
  select: (asset: MediaAsset, item: MediaItem) => boolean,
) {
  if (group.hidden) return [];
  return [
    ...group.assets.map((asset) => ({ asset, item: group as MediaItem })),
    ...group.subgroups
      .filter((item) => !item.hidden)
      .flatMap((item) => item.assets.map((asset) => ({ asset, item }))),
  ]
    .filter(({ asset, item }) => select(asset, item))
    .sort((a, b) => (a.asset.sourceOrder ?? 0) - (b.asset.sourceOrder ?? 0));
}

export function seriesOverview(group: MediaGroup) {
  const prominent = new Map<
    string,
    { asset: MediaAsset; topics: MediaItem[] }
  >();
  for (const { asset } of orderedMedia(
    group,
    (asset, item) =>
      !!(
        asset.featured ||
        asset.introductory ||
        (item !== group && item.featured)
      ),
  )) {
    const key = assetKey(asset);
    if (!prominent.has(key)) prominent.set(key, { asset, topics: [] });
  }
  const ordinary = uniqueMediaAssets(group.assets).filter(
    (asset) => !prominent.has(assetKey(asset)),
  );
  const usedArtwork = new Set(ordinary.map(assetKey));
  const topics = group.subgroups
    .filter((item) => !item.hidden)
    .flatMap((item) => {
      const firstProminent = item.assets
        .map((asset) => prominent.get(assetKey(asset)))
        .find((entry) => entry !== undefined);
      firstProminent?.topics.push(item);
      const remaining = item.assets.filter(
        (asset) => !prominent.has(assetKey(asset)),
      );
      if (firstProminent && !remaining.length) return [];
      const preview = item.sequential
        ? undefined
        : remaining.find((asset) => !usedArtwork.has(assetKey(asset)));
      if (preview) usedArtwork.add(assetKey(preview));
      return [
        {
          item,
          preview,
          useAssetCopy:
            !!preview && (!!firstProminent || preview !== item.assets[0]),
          textOnly: !!item.assets.length && !preview,
        },
      ];
    });
  return { prominent: [...prominent.values()], ordinary, topics };
}

export function featuredMediaAssets(groups: readonly MediaGroup[]) {
  const seen = new Set<string>();
  return groups.flatMap((group) =>
    orderedMedia(group, (asset) => !!asset.featured).flatMap(
      ({ item, asset }) => {
        const key = assetKey(asset);
        if (seen.has(key)) return [];
        seen.add(key);
        return [{ group, item, asset }];
      },
    ),
  );
}

// Compatibility selectors apply only to the long-standing About access point.
// Ordinary series introductions are always selected by AY markers.
const legacyAboutName = "library introduction";
const libraryGuidesName = "discover enpani audio library";

function getAboutMedia(groups: readonly MediaGroup[]) {
  const publicGroups = publicMediaGroups(groups);
  for (const group of publicGroups) {
    const targeted = orderedMedia(
      group,
      (asset) => !!asset.aboutIntroduction && asset.kind !== "image",
    );
    if (targeted.length)
      return {
        group,
        item: targeted[0]!.item,
        assets: uniqueMediaAssets(targeted.map(({ asset }) => asset)),
      };
  }
  const isVideo = (asset: MediaAsset) => asset.kind === "mp4" || !!asset.embed;
  for (const group of publicGroups) {
    const named = group.subgroups.find(
      (item) =>
        mediaKey(item.name) === legacyAboutName && item.assets.some(isVideo),
    );
    const item =
      named ??
      (mediaKey(group.name) === legacyAboutName
        ? [group, ...group.subgroups].find((entry) =>
            entry.assets.some(isVideo),
          )
        : undefined);
    if (item) return { group, item, assets: item.assets.filter(isVideo) };
  }
  for (const group of publicGroups) {
    const item = group.subgroups.find(
      (entry) =>
        mediaKey(entry.name) === libraryGuidesName &&
        entry.assets.some(isVideo),
    );
    if (!item) continue;
    const choices = item.assets.filter(isVideo);
    const intro =
      choices.find((asset) => asset.introductory) ??
      choices.find((asset) => !asset.featured) ??
      choices[0]!;
    return { group, item, assets: [intro] };
  }
}

export function mediaIntroduction(groups: readonly MediaGroup[]) {
  const match = getAboutMedia(groups);
  return match ? { ...match.item, assets: match.assets } : undefined;
}
