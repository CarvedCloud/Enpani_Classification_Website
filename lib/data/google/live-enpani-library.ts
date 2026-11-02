import "server-only";

import { unstable_cache } from "next/cache";

import type { Collection } from "@/lib/domain/collection";
import type { PublicAudio } from "@/lib/domain/audio";
import {
  fetchPublicGoogleSheetValues,
  publicEnpaniSheetConfiguration,
} from "@/lib/data/google/public-enpani-sheet";
import { importPublicEnpaniMainTable } from "@/lib/data/mappers/google-sheet-values";
import type { GoogleSheetValues } from "@/lib/data/mappers/google-sheet-values";
import { toPublicAudio } from "@/lib/domain/audio";

export const LIVE_LIBRARY_CACHE_TAG = "enpani-live-library";
const LIVE_LIBRARY_REVALIDATE_SECONDS = 15 * 60;

export type TaxonomyOrdering = {
  mainCategories: string[];
  subcategoriesByMainCategory: Record<string, string[]>;
};

export type FeaturedAudio = {
  id: string;
  audio: PublicAudio;
  youtubeUrl: string;
};

export type EnpaniLibraryContent = {
  audios: PublicAudio[];
  collections: Collection[];
  featuredAudios: FeaturedAudio[];
  taxonomyOrdering: TaxonomyOrdering;
};

function uniqueNonEmpty(values: readonly string[]): string[] {
  const seen = new Set<string>();

  return values.filter((value) => {
    const normalized = value.trim();
    if (!normalized || seen.has(normalized)) return false;
    seen.add(normalized);
    return true;
  });
}

function columnIndexContaining(
  headers: readonly string[],
  text: string,
): number {
  return headers.findIndex((header) => header.includes(text));
}

function cell(
  row: readonly (string | number | boolean | null | undefined)[],
  index: number,
): string {
  const value = row[index];
  return value == null ? "" : String(value).trim();
}

function identifier(value: string): string {
  let hash = 2166136261;

  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }

  return `collection_${(hash >>> 0).toString(36)}`;
}

function toPartSortOrder(name: string, fallback: number): number {
  const sourceOrder = Number.parseInt(name, 10);
  return Number.isFinite(sourceOrder) && sourceOrder > 0
    ? sourceOrder
    : fallback;
}

function membershipSortOrder(
  audio: PublicAudio,
  collectionName: string,
  partName: string,
): number {
  const order = audio.collectionMemberships?.find(
    (membership) =>
      membership.collectionName === collectionName &&
      membership.partName === partName,
  )?.partOrder;
  const parsed = order ? Number(order) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
}

export function parseLiveGroupHeadings(
  values: GoogleSheetValues,
  audios: readonly PublicAudio[],
) {
  const [headers = [], ...rows] = values;
  const mainCategoryColumn = columnIndexContaining(
    headers.map(String),
    "Subcategories - Named ranges",
  );
  const collectionNameColumn = columnIndexContaining(
    headers.map(String),
    "Collection Name",
  );
  const collectionPartColumn = columnIndexContaining(
    headers.map(String),
    "Collection Parts",
  );
  const featuredNumberColumn = columnIndexContaining(
    headers.map(String),
    "Featured Audios Enpani Numbers",
  );
  const featuredTitleColumn = columnIndexContaining(
    headers.map(String),
    "Featured Audios Enpani Title",
  );
  const featuredVideoColumn = columnIndexContaining(
    headers.map(String),
    "Featured Audios Video link",
  );

  if (
    mainCategoryColumn < 0 ||
    collectionNameColumn < 0 ||
    collectionPartColumn < 0
  ) {
    throw new Error(
      "The Group Headings sheet is missing required live-library columns.",
    );
  }

  const mainCategories = uniqueNonEmpty(
    rows
      .map((row) => cell(row, mainCategoryColumn))
      .filter((value) => value !== "Main Category"),
  );

  const subcategoriesByMainCategory: Record<string, string[]> = {};
  for (let index = 0; index < headers.length; index += 1) {
    const mainCategory = cell(rows[0] ?? [], index);
    if (!mainCategory || !mainCategories.includes(mainCategory)) continue;

    subcategoriesByMainCategory[mainCategory] = uniqueNonEmpty(
      rows.slice(1).map((row) => cell(row, index)),
    );
  }

  const collectionParts = new Map<string, string[]>();
  let currentCollectionName = "";
  for (const row of rows) {
    const collectionName = cell(row, collectionNameColumn);
    const partName = cell(row, collectionPartColumn);

    if (collectionName) currentCollectionName = collectionName;
    if (!currentCollectionName || !partName) continue;

    const parts = collectionParts.get(currentCollectionName) ?? [];
    if (!parts.includes(partName)) parts.push(partName);
    collectionParts.set(currentCollectionName, parts);
  }

  const collections: Collection[] = [...collectionParts].map(
    ([name, partNames], collectionIndex) => {
      const collectionId = identifier(name);
      return {
        id: collectionId,
        name,
        slug: `${
          name
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("en")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "collection"
        }-${collectionId.slice("collection_".length)}`,
        sortOrder: collectionIndex + 1,
        parts: partNames.map((partName, partIndex) => {
          const partId = `${collectionId}:${identifier(partName)}`;
          const audioIds = audios
            .filter((audio) =>
              (audio.collectionMemberships ?? []).some(
                (membership) =>
                  membership.collectionName === name &&
                  membership.partName === partName,
              ),
            )
            .sort(
              (left, right) =>
                membershipSortOrder(left, name, partName) -
                membershipSortOrder(right, name, partName),
            )
            .map((audio) => audio.id);

          return {
            id: partId,
            collectionId,
            name: partName,
            sortOrder: toPartSortOrder(partName, partIndex + 1),
            audioIds,
          };
        }),
      };
    },
  );

  const audioByNumber = new Map(
    audios
      .filter((audio) => audio.audioNumber)
      .map((audio) => [audio.audioNumber!, audio]),
  );
  const featuredAudios: FeaturedAudio[] = [];
  if (featuredNumberColumn >= 0 && featuredVideoColumn >= 0) {
    for (const row of rows) {
      const audioNumber = cell(row, featuredNumberColumn);
      const youtubeUrl = cell(row, featuredVideoColumn);
      const suppliedTitle =
        featuredTitleColumn >= 0 ? cell(row, featuredTitleColumn) : "";
      const audio = audioByNumber.get(audioNumber);

      if (!audioNumber || !youtubeUrl || !audio) continue;

      featuredAudios.push({
        id: `featured:${audio.id}`,
        audio:
          suppliedTitle && suppliedTitle !== audio.title
            ? { ...audio, title: suppliedTitle }
            : audio,
        youtubeUrl,
      });
    }
  }

  return {
    collections,
    featuredAudios,
    taxonomyOrdering: { mainCategories, subcategoriesByMainCategory },
  };
}

function addFeaturedYouTubeSources(
  audios: readonly PublicAudio[],
  featuredAudios: readonly FeaturedAudio[],
): PublicAudio[] {
  const featuredUrls = new Map(
    featuredAudios.map((featured) => [featured.audio.id, featured.youtubeUrl]),
  );

  return audios.map((audio) => {
    const youtubeUrl = featuredUrls.get(audio.id);
    if (
      !youtubeUrl ||
      audio.sources.some((source) => source.url === youtubeUrl)
    ) {
      return audio;
    }

    return {
      ...audio,
      sources: [
        ...audio.sources,
        {
          id: `${audio.id}:featured-youtube`,
          kind: "youtube",
          url: youtubeUrl,
          label: "Watch on YouTube",
        },
      ],
    };
  });
}

async function loadLiveLibraryContent(): Promise<EnpaniLibraryContent> {
  const [mainTableValues, groupHeadingsValues] = await Promise.all([
    fetchPublicGoogleSheetValues(publicEnpaniSheetConfiguration.mainTableName),
    fetchPublicGoogleSheetValues(
      publicEnpaniSheetConfiguration.groupHeadingsName,
    ),
  ]);
  const baseAudios =
    importPublicEnpaniMainTable(mainTableValues).map(toPublicAudio);
  const parsedHeadings = parseLiveGroupHeadings(
    groupHeadingsValues,
    baseAudios,
  );
  const audios = addFeaturedYouTubeSources(
    baseAudios,
    parsedHeadings.featuredAudios,
  );
  const audioById = new Map(audios.map((audio) => [audio.id, audio]));

  return {
    audios,
    collections: parsedHeadings.collections,
    taxonomyOrdering: parsedHeadings.taxonomyOrdering,
    featuredAudios: parsedHeadings.featuredAudios.map((featured) => ({
      ...featured,
      audio: audioById.get(featured.audio.id) ?? featured.audio,
    })),
  };
}

const getCachedLiveLibraryContent = unstable_cache(
  loadLiveLibraryContent,
  [
    "enpani-public-live-library-v2-written-content",
    publicEnpaniSheetConfiguration.spreadsheetId,
  ],
  {
    revalidate: LIVE_LIBRARY_REVALIDATE_SECONDS,
    tags: [LIVE_LIBRARY_CACHE_TAG],
  },
);

export function getLiveEnpaniLibraryContent(): Promise<EnpaniLibraryContent> {
  return getCachedLiveLibraryContent();
}
