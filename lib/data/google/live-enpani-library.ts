import "server-only";

import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { createHash } from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { parseLibraryWorkbook } from "./library-workbook";
import {
  createSnapshotLoader,
  newestSnapshot,
  packSnapshot,
  unpackSnapshot,
} from "./library-snapshot";

import type { Collection } from "@/lib/domain/collection";
import type { PublicAudio } from "@/lib/domain/audio";
import { publicEnpaniSheetConfiguration } from "@/lib/data/google/public-enpani-sheet";
import { importPublicEnpaniMainTable } from "@/lib/data/mappers/google-sheet-values";
import type { GoogleSheetValues } from "@/lib/data/mappers/google-sheet-values";
import { toPublicAudio } from "@/lib/domain/audio";
import { buildLiveCollections } from "@/lib/collections/live-collections";
import { collectionDiagnostics } from "@/lib/collections/collection-diagnostics";
import { readSheetVideos, type SheetVideo } from "@/lib/videos/sheet-videos";
import { readSheetMedia, type SheetMedia } from "@/lib/videos/sheet-media";
import { publicLibraryProjection } from "./publication";

export const LIVE_LIBRARY_CACHE_TAG = "enpani-live-library";
export const LIVE_LIBRARY_REVALIDATE_SECONDS = 300;
const preparedSnapshot = new AsyncLocalStorage<string>();
let lastFailedAt = 0;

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
  syncedAt: string;
  revision: string;
  audios: PublicAudio[];
  collections: Collection[];
  featuredAudios: FeaturedAudio[];
  taxonomyOrdering: TaxonomyOrdering;
  videos?: SheetVideo[];
  media?: SheetMedia;
};
type EditorialLibraryContent = EnpaniLibraryContent & { videos: SheetVideo[] };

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
  const key = (value: string) =>
    value.replace(/\s+/g, " ").trim().toLowerCase();
  return headers.findIndex((header) => key(header).includes(key(text)));
}

function cell(
  row: readonly (string | number | boolean | null | undefined)[],
  index: number,
): string {
  const value = row[index];
  return value == null ? "" : String(value).trim();
}

export function parseLiveGroupHeadings(
  values: GoogleSheetValues,
  audios: readonly PublicAudio[],
) {
  const [headers = [], ...rows] = values;
  // Visualization used to merge the first two header rows automatically. The
  // lossless export preserves both, including the three "Featured Audios" cells.
  const lookupHeaders = headers.map(
    (header, index) => `${String(header ?? "")} ${cell(rows[0] ?? [], index)}`,
  );
  const mainCategoryColumn = columnIndexContaining(
    lookupHeaders,
    "Subcategories - Named ranges",
  );
  const collectionNameColumn = columnIndexContaining(
    lookupHeaders,
    "Collection Name",
  );
  const collectionPartColumn = columnIndexContaining(
    lookupHeaders,
    "Collection Parts",
  );
  const featuredNumberColumn = columnIndexContaining(
    lookupHeaders,
    "Featured Audios Enpani Numbers",
  );
  const featuredTitleColumn = columnIndexContaining(
    lookupHeaders,
    "Featured Audios Enpani Title",
  );
  const featuredVideoColumn = columnIndexContaining(
    lookupHeaders,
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

  const collections = buildLiveCollections(
    rows.map((row) => ({
      name: cell(row, collectionNameColumn),
      part: cell(row, collectionPartColumn),
    })),
    audios,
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

export function processLibraryValues(
  mainTableValues: GoogleSheetValues,
  groupHeadingsValues: GoogleSheetValues,
) {
  const imported = importPublicEnpaniMainTable(mainTableValues);
  const baseAudios = imported.map(toPublicAudio);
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
    videos: readSheetVideos(groupHeadingsValues),
    media: readSheetMedia(groupHeadingsValues, mainTableValues, imported),
    collections: parsedHeadings.collections,
    taxonomyOrdering: parsedHeadings.taxonomyOrdering,
    featuredAudios: parsedHeadings.featuredAudios.map((featured) => ({
      ...featured,
      audio: audioById.get(featured.audio.id) ?? featured.audio,
    })),
  };
}

const loadLiveLibraryContent = createSnapshotLoader(async () => {
  try {
    const url = new URL(
      `https://docs.google.com/spreadsheets/d/${publicEnpaniSheetConfiguration.spreadsheetId}/export`,
    );
    url.searchParams.set("format", "xlsx");
    // Bypass upstream export caches as well as Next's individual fetch cache.
    url.searchParams.set("snapshot", String(Date.now()));
    const response = await fetch(url, {
      cache: "no-store",
      headers: { "cache-control": "no-cache" },
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok)
      throw new Error(`Workbook retrieval failed (${response.status}).`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length > 20 * 1024 * 1024)
      throw new Error("Workbook exceeds the import size limit.");
    const values = parseLibraryWorkbook(bytes);
    const content = processLibraryValues(
      values.mainTable,
      values.groupHeadings,
    );
    if (
      !content.audios.length ||
      !content.collections.length ||
      !content.taxonomyOrdering.mainCategories.length
    )
      throw new Error(
        "Incomplete library snapshot; retaining the previous successful cache entry.",
      );
    const revision = createHash("sha256")
      .update(JSON.stringify(content))
      .digest("hex")
      .slice(0, 20);
    const diagnostics = collectionDiagnostics(
      content.collections,
      content.audios,
    );
    if (
      diagnostics.unmatched.length ||
      diagnostics.duplicateOrders.length ||
      diagnostics.duplicateNumbers.length
    )
      console.warn(
        "[enpani-sync] collection mapping diagnostics",
        JSON.stringify(diagnostics),
      );
    const snapshot = {
      ...content,
      revision,
      syncedAt: new Date().toISOString(),
    };
    const packed = packSnapshot(snapshot);
    console.info("[enpani-sync] success", {
      revision,
      syncedAt: snapshot.syncedAt,
      audios: content.audios.length,
      collections: content.collections.length,
      cacheBytes: packed.length,
    });
    return packed;
  } catch (error) {
    lastFailedAt = Date.now();
    // Throwing preserves Next's last successful persistent cache entry. Never
    // return a static CSV, empty catalogue, or a partially refreshed worksheet.
    console.error(
      "[enpani-sync] refresh failed; keeping last successful snapshot",
      error instanceof Error ? error.message : "Unknown failure",
    );
    throw error;
  }
});

const getCachedLiveLibraryContent = unstable_cache(
  async () => preparedSnapshot.getStore() ?? loadLiveLibraryContent(),
  [
    "enpani-server-library-v7-multimedia",
    publicEnpaniSheetConfiguration.spreadsheetId,
  ],
  {
    revalidate: LIVE_LIBRARY_REVALIDATE_SECONDS,
    tags: [LIVE_LIBRARY_CACHE_TAG],
  },
);

let latest: EditorialLibraryContent | undefined;
const publicProjections = new WeakMap<
  EditorialLibraryContent,
  EnpaniLibraryContent
>();
let latestPacked: string | undefined;
// A render (layout, metadata, page) resolves precisely one immutable snapshot.
export const getEditorialLibrarySnapshot = cache(
  async (): Promise<EditorialLibraryContent> => {
    let packed: string;
    try {
      packed = await getCachedLiveLibraryContent();
    } catch (error) {
      // A blocking refresh can still miss the framework cache. Don't publish
      // the fallback as a new refresh or reset its successful timestamp.
      if (latest) return latest;
      throw error;
    }
    if (packed !== latestPacked) {
      const candidate = unpackSnapshot<EditorialLibraryContent>(packed);
      latest = newestSnapshot(latest, candidate);
      if (latest === candidate) {
        latestPacked = packed;
        publicProjections.set(candidate, {
          revision: candidate.revision,
          syncedAt: candidate.syncedAt,
          taxonomyOrdering: candidate.taxonomyOrdering,
          ...publicLibraryProjection(candidate),
        });
      }
    }
    return latest!;
  },
);

export const getLiveEnpaniLibraryContent = cache(
  async (): Promise<EnpaniLibraryContent> => {
    const snapshot = await getEditorialLibrarySnapshot();
    return publicProjections.get(snapshot)!;
  },
);

export function librarySyncWarning(syncedAt: string) {
  const timestamp = Date.parse(syncedAt);
  if (lastFailedAt > timestamp)
    return "The last sync attempt failed. Showing the last successful update.";
  if (Date.now() - timestamp > (LIVE_LIBRARY_REVALIDATE_SECONDS + 120) * 1000)
    return "The next sync is delayed. Showing the last successful update.";
  return null;
}

const MANUAL_COOLDOWN_MS = 60_000;
let manualPending: Promise<{ syncedAt: string; revision: string }> | undefined;
let nextManualSync = 0;

export function syncLibraryNow() {
  if (manualPending || Date.now() < nextManualSync) return undefined;
  nextManualSync = Date.now() + MANUAL_COOLDOWN_MS;
  const run = async () => {
    // Keep the previous Data Cache entry untouched if fetching or validation fails.
    const packed = await loadLiveLibraryContent();
    const candidate = unpackSnapshot<EditorialLibraryContent>(packed);
    revalidateTag(LIVE_LIBRARY_CACHE_TAG, "max");
    const written = await preparedSnapshot.run(
      packed,
      getCachedLiveLibraryContent,
    );
    if (written !== packed)
      throw new Error(
        "The new workbook could not be accepted by the shared cache.",
      );
    return { syncedAt: candidate.syncedAt, revision: candidate.revision };
  };
  manualPending = run().finally(() => {
    manualPending = undefined;
  });
  return manualPending;
}
