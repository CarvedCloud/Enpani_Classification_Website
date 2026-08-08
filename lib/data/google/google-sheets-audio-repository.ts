import "server-only";

import { unstable_cache } from "next/cache";

import {
  fetchGoogleMainTableValues,
  type GoogleSheetsConfiguration,
} from "@/lib/data/google/google-sheets-client";
import { importGoogleSheetMainTable } from "@/lib/data/mappers/google-sheet-values";
import type {
  AudioRepository,
  SearchQuery,
} from "@/lib/data/repositories/audio-repository";
import { toPublicAudio, type PublicAudio } from "@/lib/domain/audio";
import { searchAudios } from "@/lib/search/catalogue-search";

export const CATALOGUE_CACHE_TAG = "enpani-catalogue";
const CATALOGUE_REVALIDATE_SECONDS = 60 * 60;

type MainTableValuesLoader = typeof fetchGoogleMainTableValues;

function createCachedCatalogue(
  configuration: GoogleSheetsConfiguration,
  loadValues: MainTableValuesLoader,
) {
  return unstable_cache(
    async () => {
      const values = await loadValues(configuration);
      return importGoogleSheetMainTable(values).map(toPublicAudio);
    },
    [
      "enpani-google-main-table",
      configuration.spreadsheetId,
      configuration.mainTableName,
    ],
    {
      revalidate: CATALOGUE_REVALIDATE_SECONDS,
      tags: [CATALOGUE_CACHE_TAG],
    },
  );
}

/** Server-only live repository. It intentionally returns public-safe records. */
export class GoogleSheetsAudioRepository implements AudioRepository {
  private readonly getCachedCatalogue: ReturnType<typeof createCachedCatalogue>;

  public constructor(
    configuration: GoogleSheetsConfiguration,
    loadValues: MainTableValuesLoader = fetchGoogleMainTableValues,
  ) {
    this.getCachedCatalogue = createCachedCatalogue(configuration, loadValues);
  }

  async getAll(): Promise<PublicAudio[]> {
    return this.getCachedCatalogue();
  }

  async getById(id: string): Promise<PublicAudio | null> {
    const catalogue = await this.getAll();
    return catalogue.find((audio) => audio.id === id) ?? null;
  }

  async getBySlug(slug: string): Promise<PublicAudio | null> {
    const catalogue = await this.getAll();
    return catalogue.find((audio) => audio.slug === slug) ?? null;
  }

  async search(query: SearchQuery): Promise<PublicAudio[]> {
    return searchAudios(await this.getAll(), query);
  }
}
