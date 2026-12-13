import "server-only";
import type { Collection } from "@/lib/domain/collection";
import type { PublicAudio } from "@/lib/domain/audio";
import {
  collectionMatchingKey,
  findCollectionBySlug,
} from "@/lib/collections/collection-names";
import { takeStatusFlags } from "@/lib/collections/status-flags";
import { httpsUrl, type SheetVideo } from "@/lib/videos/sheet-videos";
import { siteUrl } from "@/lib/site-config";
import {
  locateMedia,
  mediaHref,
  publicMediaGroups,
  type MediaGroup,
  type SheetMedia,
} from "@/lib/videos/sheet-media";

export function safeRelatedLink(
  value: string | undefined,
  visible: readonly Collection[],
  hidden: readonly Collection[] = [],
  media: readonly MediaGroup[] = [],
  preview = false,
) {
  if (!value || /[\\\u0000-\u0020\u007f]/.test(value)) return;
  const origin = "https://enpani-classification-website.vercel.app";
  const external = !value.startsWith("/");
  if (!external && value.startsWith("//")) return;
  const url = external ? httpsUrl(value) : new URL(value, origin);
  if (!url) return;
  if (external && url.origin !== origin && url.origin !== siteUrl?.origin)
    return url.href;
  let path: string;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    return;
  }
  const mediaPath = path.match(
    /^\/watch-discover\/([^/%\\]+)(?:\/([^/%\\]+))?\/?$/,
  );
  if (mediaPath) {
    const match = locateMedia(media, mediaPath[1]!, mediaPath[2]);
    if (!match) return;
    const previewLink = preview && (match.group.hidden || match.item.hidden);
    return (
      mediaHref(match.group, match.item, previewLink) + url.search + url.hash
    );
  }
  if (
    !/^\/(?:collections|categories|audio|read-reflect|search|new-arrivals|watch-discover|about)(?:\/[^/%\\]+)?\/?$/.test(
      path,
    ) &&
    path !== "/"
  )
    return;
  const collectionSlug = path.match(/^\/collections\/([^/]+)\/?$/)?.[1];
  if (collectionSlug) {
    if (findCollectionBySlug(hidden, collectionSlug)) return;
    const journey = findCollectionBySlug(visible, collectionSlug);
    if (!journey) return;
    // Canonicalize legacy links here so their part hash survives navigation.
    return "/collections/" + journey.slug + url.search + url.hash;
  }
  return url.pathname + url.search + url.hash;
}

export function publicLibraryProjection<
  F extends { audio: PublicAudio },
>(data: {
  collections: Collection[];
  audios: PublicAudio[];
  featuredAudios: F[];
  videos: SheetVideo[];
  media?: SheetMedia;
}) {
  const collections = data.collections.filter((c) => c.status !== "hidden");
  const hidden = data.collections.filter((c) => c.status === "hidden");
  const keys = new Set(hidden.map((c) => collectionMatchingKey(c.name)));
  const media = data.media ? publicMediaGroups(data.media.groups) : [];
  const stripHidden = (audio: PublicAudio): PublicAudio =>
    audio.collectionMemberships?.length
      ? {
          ...audio,
          collectionMemberships: audio.collectionMemberships.flatMap((m) => {
            const { text, flags, issue } = takeStatusFlags(m.collectionName, [
              "hidden",
              "ongoing",
              "new",
            ]);
            const key = collectionMatchingKey(m.collectionName);
            if (
              keys.has(key) ||
              ((flags.has("hidden") || issue) &&
                !collections.some((c) => collectionMatchingKey(c.name) === key))
            )
              return [];
            return [{ ...m, collectionName: text }];
          }),
        }
      : audio;
  return {
    collections,
    audios: data.audios.map(stripHidden),
    featuredAudios: data.featuredAudios.map((f) => ({
      ...f,
      audio: stripHidden(f.audio),
    })),
    media: data.media && {
      modern: data.media.modern,
      groups: sanitizeMediaLinks(media, (link) =>
        safeRelatedLink(link, collections, hidden, media),
      ),
    },
    videos: data.videos
      .filter((v) => !v.hidden)
      .map((v) => ({
        ...v,
        related: safeRelatedLink(v.related, collections, hidden, media),
      })),
  };
}

export function sanitizeMediaLinks(
  groups: readonly MediaGroup[],
  safe: (link: string) => string | undefined,
) {
  const related = (links: string[]) => [
    ...new Set(links.flatMap((link) => safe(link) ?? [])),
  ];
  return groups.map((group) => ({
    ...group,
    related: related(group.related),
    subgroups: group.subgroups.map((item) => ({
      ...item,
      related: related(item.related),
    })),
  }));
}
