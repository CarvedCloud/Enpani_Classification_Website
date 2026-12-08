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

export function safeRelatedLink(
  value: string | undefined,
  visible: readonly Collection[],
  hidden: readonly Collection[] = [],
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
}) {
  const collections = data.collections.filter((c) => c.status !== "hidden");
  const hidden = data.collections.filter((c) => c.status === "hidden");
  const keys = new Set(hidden.map((c) => collectionMatchingKey(c.name)));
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
    videos: data.videos
      .filter((v) => !v.hidden)
      .map((v) => ({
        ...v,
        related: safeRelatedLink(v.related, collections, hidden),
      })),
  };
}
