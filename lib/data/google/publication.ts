import "server-only";
import type { Collection } from "@/lib/domain/collection";
import type { PublicAudio } from "@/lib/domain/audio";
import {
  collectionMatchingKey,
  findCollectionBySlug,
} from "@/lib/collections/collection-names";
import { takeStatusFlags } from "@/lib/collections/status-flags";
import {
  httpsUrl,
  splitRelatedContentLinks,
  type SheetVideo,
} from "@/lib/videos/sheet-videos";
import { siteUrl } from "@/lib/site-config";
import { buildPrimaryTaxonomy } from "@/lib/taxonomy/primary-taxonomy";
import { mediaKey } from "@/lib/videos/media-references";
import { mediaLabels } from "@/lib/videos/media-labels";
import { isReadable } from "@/lib/reading/written-content";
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
) {
  if (!value || /[\\\u0000-\u0020\u007f]/.test(value)) return;
  const origin = "https://enpani-classification-website.vercel.app";
  const external = !value.startsWith("/");
  if (!external && value.startsWith("//")) return;
  if (external && !/^https:\/\/[^/]/i.test(value)) return;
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
    return mediaHref(match.group, match.item) + url.search + url.hash;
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
  const taxonomy = buildPrimaryTaxonomy(data.audios);
  const audioBySlug = new Map(data.audios.map((audio) => [audio.slug, audio]));
  const related = (value: string) => {
    const titled = value.match(/^(.+?)\s*\|\s*(https:\/\/\S+)$/i);
    const title = titled?.[1]?.trim();
    const named = titled
      ? null
      : value.match(/^(category|subcategory|collection):\s*(.+)$/i);
    const matchName = <T extends { name: string }>(
      entries: readonly T[],
      name: string,
    ) => {
      const exact = entries.find((entry) => entry.name === name.trim());
      if (exact) return exact;
      const matches = entries.filter(
        (entry) => mediaKey(entry.name) === mediaKey(name),
      );
      return matches.length === 1 ? matches[0] : undefined;
    };
    if (named) {
      const [, kind, name] = named;
      if (kind.toLowerCase() === "collection") {
        const collection = matchName(collections, name);
        if (collection)
          return {
            href: "/collections/" + collection.slug,
            label: collection.name,
          };
      } else {
        const separator =
          kind.toLowerCase() === "subcategory" ? name.indexOf(">") : -1;
        const category = matchName(
          taxonomy,
          separator < 0 ? name : name.slice(0, separator),
        );
        if (category && kind.toLowerCase() === "category")
          return { href: "/categories/" + category.slug, label: category.name };
        if (category && separator >= 0) {
          const subcategory = matchName(
            category.subcategories,
            name.slice(separator + 1),
          );
          if (subcategory)
            return {
              href: `/categories/${category.slug}?subcategory=${encodeURIComponent(subcategory.slug)}`,
              label: subcategory.name,
            };
        }
      }
      return;
    }
    if (titled && !title) return;
    const target = titled?.[2] ?? value;
    const href = safeRelatedLink(target, collections, hidden, media);
    if (!href) return;
    if (!href.startsWith("/"))
      return {
        href,
        label: title ?? new URL(href).hostname.replace(/^www\./, ""),
        explicit: !!title,
      };
    const url = new URL(href, "https://enpani.invalid");
    const [, section, slug] = url.pathname.split("/");
    if (slug && section === "categories") {
      const category = taxonomy.find((entry) => entry.slug === slug);
      const sub = url.searchParams.get("subcategory");
      const label = sub
        ? category?.subcategories.find((entry) => entry.slug === sub)?.name
        : category?.name;
      return label ? { href, label } : undefined;
    }
    if (slug && (section === "audio" || section === "read-reflect")) {
      const audio = audioBySlug.get(slug);
      return audio && (section !== "read-reflect" || isReadable(audio))
        ? { href, label: audio.title }
        : undefined;
    }
    if (slug && section === "collections") {
      const collection = collections.find((entry) => entry.slug === slug);
      return collection ? { href, label: collection.name } : undefined;
    }
    if (slug && section === "watch-discover") {
      const match = locateMedia(media, slug, url.pathname.split("/")[3]);
      return match ? { href, label: match.item.name } : undefined;
    }
    if (slug) return;
    const names: Record<string, string> = {
      "/": "Home",
      "/categories": "Categories",
      "/collections": "Collections",
      "/about": "About EnPani",
      "/search": "Search",
      "/read-reflect": "Read & Reflect",
      "/new-arrivals": "New Arrivals",
      "/watch-discover": mediaLabels.directory,
    };
    const label = names[url.pathname.replace(/\/$/, "") || "/"];
    return label ? { href, label } : undefined;
  };
  let unresolved = 0;
  const projectTopics = (links: string[]) => {
    const targets = new Map<
      string,
      { href: string; label: string; explicit?: boolean }
    >();
    for (const value of links) {
      const destination = related(value);
      if (!destination) {
        unresolved++;
        continue;
      }
      const previous = targets.get(destination.href);
      if (!previous || (destination.explicit && !previous.explicit))
        targets.set(destination.href, destination);
    }
    return {
      related: [...targets.keys()],
      relatedTopics: [...targets.values()].map(({ href, label }) => ({
        href,
        label,
      })),
    };
  };
  const publicMedia = media.map((group) => ({
    ...group,
    ...projectTopics(group.related),
    subgroups: group.subgroups.map((item) => ({
      ...item,
      ...projectTopics(item.related),
    })),
  }));
  if (unresolved)
    console.warn(
      `[enpani-sync] Omitted ${unresolved} unresolved or unpublished media links.`,
    );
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
      groups: publicMedia,
    },
    videos: data.videos
      .filter((v) => !v.hidden)
      .map((v) => {
        const links = projectTopics(splitRelatedContentLinks(v.related ?? ""));
        return {
          ...v,
          related: links.related[0],
          relatedTopics: links.relatedTopics,
        };
      }),
  };
}
