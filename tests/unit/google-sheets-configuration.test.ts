import { describe, expect, it } from "vitest";

import { getGoogleSheetsConfiguration } from "@/lib/data/google/google-sheets-client";

describe("Google Sheets configuration", () => {
  it("keeps the CSV adapter active when live configuration is absent", () => {
    expect(getGoogleSheetsConfiguration({})).toBeNull();
  });

  it("rejects partial live configuration instead of silently falling back", () => {
    expect(() =>
      getGoogleSheetsConfiguration({ GOOGLE_SHEET_ID: "spreadsheet-id" }),
    ).toThrow("configuration is incomplete");
  });

  it("normalizes Vercel-style escaped private key newlines server-side", () => {
    expect(
      getGoogleSheetsConfiguration({
        GOOGLE_SHEET_ID: "spreadsheet-id",
        GOOGLE_SHEET_MAIN_TABLE: "Main Table",
        GOOGLE_SERVICE_ACCOUNT_EMAIL: "reader@example.iam.gserviceaccount.com",
        GOOGLE_PRIVATE_KEY: "line-one\\nline-two",
      }),
    ).toMatchObject({
      privateKey: "line-one\nline-two",
      mainTableName: "Main Table",
    });
  });
});
