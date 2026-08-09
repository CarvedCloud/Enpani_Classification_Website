import "server-only";

import type { GoogleSheetValues } from "@/lib/data/mappers/google-sheet-values";

const GOOGLE_SHEETS_ORIGIN = "https://docs.google.com";

export const publicEnpaniSheetConfiguration = {
  spreadsheetId: "1pA8PhZDhOhGcSItKiG8-oxj875v9iVwXbi0lOnYxv04",
  mainTableName: "Main Table",
  groupHeadingsName: "Group Headings",
} as const;

type VisualizationCell = {
  v?: boolean | number | string | null;
  f?: string | null;
} | null;

type VisualizationResponse = {
  status: "ok" | "error";
  errors?: Array<{ detailed_message?: string; message?: string }>;
  table?: {
    cols?: Array<{ label?: string | null }>;
    rows?: Array<{ c?: VisualizationCell[] }>;
  };
};

function cellText(cell: VisualizationCell): string {
  if (!cell) return "";
  if (cell.f != null) return cell.f;
  return cell.v == null ? "" : String(cell.v);
}

export function parsePublicGoogleSheetResponse(
  payload: string,
): VisualizationResponse {
  const match = payload.match(
    /^\s*\/\*O_o\*\/\s*google\.visualization\.Query\.setResponse\((.*)\);\s*$/s,
  );

  if (!match) {
    throw new Error(
      "Google Sheets returned an unexpected public-feed response.",
    );
  }

  return JSON.parse(match[1]) as VisualizationResponse;
}

export async function fetchPublicGoogleSheetValues(
  sheetName: string,
  fetcher: typeof fetch = fetch,
): Promise<GoogleSheetValues> {
  const url = new URL(
    `/spreadsheets/d/${publicEnpaniSheetConfiguration.spreadsheetId}/gviz/tq`,
    GOOGLE_SHEETS_ORIGIN,
  );
  url.searchParams.set("tqx", "out:json");
  url.searchParams.set("sheet", sheetName);

  const response = await fetcher(url, {
    headers: { accept: "application/json" },
    // `unstable_cache` controls the server-side lifetime for this request.
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Public Google Sheet request failed with status ${response.status}.`,
    );
  }

  const result = parsePublicGoogleSheetResponse(await response.text());

  if (result.status !== "ok" || !result.table) {
    const message =
      result.errors?.[0]?.detailed_message ??
      result.errors?.[0]?.message ??
      "Unknown Google Sheets query error.";
    throw new Error(`Public Google Sheet query failed: ${message}`);
  }

  const headers = result.table.cols?.map((column) => column.label ?? "") ?? [];
  const rows =
    result.table.rows?.map((row) => (row.c ?? []).map(cellText)) ?? [];

  return [headers, ...rows];
}
