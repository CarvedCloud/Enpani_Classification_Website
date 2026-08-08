import { readFile } from "node:fs/promises";
import path from "node:path";

import { parse } from "csv-parse/sync";
import { cache } from "react";
import "server-only";

import {
  mapMainTableRow,
  type MainTableRow,
} from "@/lib/data/mappers/main-table";
import {
  toPublicAudio,
  type ImportedAudio,
  type PublicAudio,
} from "@/lib/domain/audio";

const CATALOGUE_FILENAME = "Enpani Classification - Main Table.csv";
/**
 * Temporary user-approved local-development stand-in. The supplied CSV has no
 * media URLs, so it is deliberately represented as YouTube only, never as a
 * browser-playable direct-audio source.
 */
export const STATIC_PLACEHOLDER_YOUTUBE_URL =
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

function valueAt(row: string[], index: number): string | undefined {
  return index >= 0 ? row[index] : undefined;
}

function createNamedRow(headers: string[], values: string[]): MainTableRow {
  return {
    Title: valueAt(values, headers.indexOf("Title")),
    Translated: valueAt(values, headers.indexOf("Translated")),
    "Main Category": valueAt(values, headers.indexOf("Main Category")),
    Subcategory: valueAt(values, headers.indexOf("Subcategory")),
    "Main Group": valueAt(values, headers.indexOf("Main Group")),
    "Sub Group": valueAt(values, headers.indexOf("Sub Group")),
    Question: valueAt(values, headers.indexOf("Question")),
    Tags: valueAt(values, headers.indexOf("Tags")),
    Comments: valueAt(values, headers.indexOf("Comments")),
    "Volunteer Name": valueAt(values, headers.indexOf("Volunteer Name")),
    "Checked by": valueAt(values, headers.indexOf("Checked by")),
  };
}

function withStaticPlaceholderSource(audio: ImportedAudio): ImportedAudio {
  return {
    ...audio,
    sources: [
      {
        id: `${audio.id}:youtube-placeholder`,
        kind: "youtube",
        url: STATIC_PLACEHOLDER_YOUTUBE_URL,
        label: "Watch on YouTube (temporary placeholder)",
      },
    ],
  };
}

/**
 * Imports only named, per-audio columns. Repeated blank helper/configuration
 * columns in the source CSV are purposefully ignored.
 */
export function importMainTableCsv(csv: string): ImportedAudio[] {
  const records = parse(csv, {
    bom: true,
    relax_column_count: true,
    skip_empty_lines: false,
  }) as string[][];

  const [headers, ...rows] = records;

  if (!headers?.includes("Title")) {
    throw new Error("The Main Table CSV does not contain a Title column.");
  }

  return rows.flatMap((values, index) => {
    const namedRow = createNamedRow(headers, values);

    if (!namedRow.Title?.trim()) {
      return [];
    }

    // The first unnamed source column is retained as an internal reference,
    // never treated as a public or immutable application ID.
    return [
      withStaticPlaceholderSource(
        mapMainTableRow(namedRow, index + 2, valueAt(values, 0)),
      ),
    ];
  });
}

export const getLocalImportedCatalogue = cache(
  async (): Promise<ImportedAudio[]> => {
    const csvPath = path.join(process.cwd(), CATALOGUE_FILENAME);
    const csv = await readFile(csvPath, "utf8");

    return importMainTableCsv(csv);
  },
);

export const getLocalPublicCatalogue = cache(
  async (): Promise<PublicAudio[]> => {
    const catalogue = await getLocalImportedCatalogue();
    return catalogue.map(toPublicAudio);
  },
);
