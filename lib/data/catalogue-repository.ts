import "server-only";

import { getGoogleSheetsConfiguration } from "@/lib/data/google/google-sheets-client";
import { GoogleSheetsAudioRepository } from "@/lib/data/google/google-sheets-audio-repository";
import { localCsvAudioRepository } from "@/lib/data/local/local-csv-audio-repository";
import type { AudioRepository } from "@/lib/data/repositories/audio-repository";

const googleSheetsConfiguration = getGoogleSheetsConfiguration();

/**
 * The app uses the supplied CSV until all live Sheet variables are set. It
 * never falls back after detecting a partial live configuration.
 */
export const catalogueRepository: AudioRepository = googleSheetsConfiguration
  ? new GoogleSheetsAudioRepository(googleSheetsConfiguration)
  : localCsvAudioRepository;

export const catalogueSource = googleSheetsConfiguration
  ? "google-sheets"
  : "local-csv";
