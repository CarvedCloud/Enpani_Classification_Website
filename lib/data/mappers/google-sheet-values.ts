import {
  MAIN_TABLE_HEADERS,
  mapMainTableRow,
  type MainTableRow,
} from "@/lib/data/mappers/main-table";
import type { ImportedAudio } from "@/lib/domain/audio";

export type GoogleSheetCell = boolean | number | string | null | undefined;
export type GoogleSheetValues = readonly (readonly GoogleSheetCell[])[];

function cellText(value: GoogleSheetCell): string {
  return value == null ? "" : String(value);
}

function createNamedRow(
  headers: readonly string[],
  values: readonly GoogleSheetCell[],
): MainTableRow {
  return headers.reduce<MainTableRow>((row, header, index) => {
    if (header) row[header] = cellText(values[index]);
    return row;
  }, {});
}

/**
 * Main Table imports from Google Sheets require the planned immutable Record
 * ID. This avoids making row movement an accidental public identity change.
 */
export function importGoogleSheetMainTable(
  values: GoogleSheetValues,
): ImportedAudio[] {
  const [rawHeaders, ...rows] = values;
  const headers = rawHeaders?.map(cellText) ?? [];

  if (!headers.includes(MAIN_TABLE_HEADERS.title)) {
    throw new Error("The Google Main Table does not contain a Title column.");
  }

  if (!headers.includes(MAIN_TABLE_HEADERS.recordId)) {
    throw new Error(
      "The Google Main Table requires an immutable Record ID column before it can be published.",
    );
  }

  const recordIds = new Set<string>();
  const catalogue: ImportedAudio[] = [];

  for (const [index, valuesRow] of rows.entries()) {
    const sourceRow = index + 2;
    const row = createNamedRow(headers, valuesRow);

    if (!row[MAIN_TABLE_HEADERS.title]?.trim()) continue;

    const recordId = row[MAIN_TABLE_HEADERS.recordId]?.trim();

    if (!recordId) {
      throw new Error(
        `Google Main Table row ${sourceRow} is missing its immutable Record ID.`,
      );
    }

    if (recordIds.has(recordId)) {
      throw new Error(
        `Google Main Table contains duplicate Record ID “${recordId}”.`,
      );
    }

    recordIds.add(recordId);
    catalogue.push(mapMainTableRow(row, sourceRow));
  }

  return catalogue;
}

/**
 * Imports the supplied public Enpani sheet. Its live Main Table currently
 * keeps the EnPani number in its first, intentionally blank-headed column.
 * We give that column an explicit mapping name at this boundary only; no UI
 * code relies on a spreadsheet column position.
 */
export function importPublicEnpaniMainTable(
  values: GoogleSheetValues,
): ImportedAudio[] {
  const [rawHeaders, ...rows] = values;
  const headers = (rawHeaders?.map(cellText) ?? []).map((header, index) =>
    index === 0 && !header.trim() ? MAIN_TABLE_HEADERS.audioNumber : header,
  );

  if (!headers.includes(MAIN_TABLE_HEADERS.title)) {
    throw new Error(
      "The public Enpani Main Table does not contain a Title column.",
    );
  }

  if (!headers.includes(MAIN_TABLE_HEADERS.audioNumber)) {
    throw new Error(
      "The public Enpani Main Table does not contain an EnPani # column.",
    );
  }

  const catalogue: ImportedAudio[] = [];

  for (const [index, valuesRow] of rows.entries()) {
    const sourceRow = index + 2;
    const row = createNamedRow(headers, valuesRow);

    if (!row[MAIN_TABLE_HEADERS.title]?.trim()) continue;

    catalogue.push(mapMainTableRow(row, sourceRow));
  }

  return catalogue;
}
