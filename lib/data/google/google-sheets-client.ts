import "server-only";

import { google } from "googleapis";

import type { GoogleSheetValues } from "@/lib/data/mappers/google-sheet-values";

const GOOGLE_SHEETS_READONLY_SCOPE =
  "https://www.googleapis.com/auth/spreadsheets.readonly";

export type GoogleSheetsConfiguration = {
  spreadsheetId: string;
  mainTableName: string;
  serviceAccountEmail: string;
  privateKey: string;
};

type Environment = Record<string, string | undefined>;

function normalizedEnvironmentValue(
  value: string | undefined,
): string | undefined {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

/**
 * Returns null only when live Sheets has not been configured at all. A partial
 * setup is an operational error: falling back to a stale CSV would be unsafe.
 */
export function getGoogleSheetsConfiguration(
  environment: Environment = process.env,
): GoogleSheetsConfiguration | null {
  const configuration = {
    spreadsheetId: normalizedEnvironmentValue(environment.GOOGLE_SHEET_ID),
    mainTableName: normalizedEnvironmentValue(
      environment.GOOGLE_SHEET_MAIN_TABLE,
    ),
    serviceAccountEmail: normalizedEnvironmentValue(
      environment.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    ),
    privateKey: normalizedEnvironmentValue(environment.GOOGLE_PRIVATE_KEY),
  };
  const values = Object.values(configuration);

  if (values.every((value) => !value)) return null;

  const missing = [
    ["GOOGLE_SHEET_ID", configuration.spreadsheetId],
    ["GOOGLE_SHEET_MAIN_TABLE", configuration.mainTableName],
    ["GOOGLE_SERVICE_ACCOUNT_EMAIL", configuration.serviceAccountEmail],
    ["GOOGLE_PRIVATE_KEY", configuration.privateKey],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    throw new Error(
      `Google Sheets configuration is incomplete: ${missing.join(", ")}.`,
    );
  }

  return {
    spreadsheetId: configuration.spreadsheetId!,
    mainTableName: configuration.mainTableName!,
    serviceAccountEmail: configuration.serviceAccountEmail!,
    privateKey: configuration.privateKey!.replace(/\\n/g, "\n"),
  };
}

function spreadsheetRange(mainTableName: string): string {
  return `'${mainTableName.replaceAll("'", "''")}'!A:ZZ`;
}

export async function fetchGoogleMainTableValues(
  configuration: GoogleSheetsConfiguration,
): Promise<GoogleSheetValues> {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: configuration.serviceAccountEmail,
      private_key: configuration.privateKey,
    },
    scopes: [GOOGLE_SHEETS_READONLY_SCOPE],
  });
  const sheets = google.sheets({ version: "v4", auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: configuration.spreadsheetId,
    range: spreadsheetRange(configuration.mainTableName),
    majorDimension: "ROWS",
  });

  return response.data.values ?? [];
}
