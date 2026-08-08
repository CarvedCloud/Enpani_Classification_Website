import { describe, expect, it } from "vitest";

import { importGoogleSheetMainTable } from "@/lib/data/mappers/google-sheet-values";
import { toPublicAudio } from "@/lib/domain/audio";

describe("Google Main Table import", () => {
  const headers = [
    "Record ID",
    "Title",
    "Translated",
    "Direct Audio URL",
    "YouTube URL",
    "Duration Seconds",
    "Language",
    "Volunteer Name",
  ];

  it("maps approved enrichment while preserving a Record ID-derived identity", () => {
    const [audio] = importGoogleSheetMainTable([
      headers,
      [
        "ENPANI-42",
        "அம்மா",
        "Mother",
        "https://media.example.org/amma.mp3",
        "https://www.youtube.com/watch?v=amma",
        "125",
        "Tamil",
        "Internal volunteer",
      ],
    ]);

    expect(audio).toMatchObject({
      title: "அம்மா",
      translatedTitle: "Mother",
      sourceRecordId: "ENPANI-42",
      durationSeconds: 125,
      language: "Tamil",
      sources: [
        {
          kind: "direct-audio",
          url: "https://media.example.org/amma.mp3",
        },
        {
          kind: "youtube",
          url: "https://www.youtube.com/watch?v=amma",
        },
      ],
    });
    expect(toPublicAudio(audio)).not.toHaveProperty("editorial");
    expect(toPublicAudio(audio)).not.toHaveProperty("sourceRecordId");
  });

  it("requires Record ID values and rejects duplicate identities", () => {
    expect(() =>
      importGoogleSheetMainTable([headers, ["", "Missing identity"]]),
    ).toThrow("missing its immutable Record ID");

    expect(() =>
      importGoogleSheetMainTable([
        headers,
        ["ENPANI-42", "First"],
        ["ENPANI-42", "Second"],
      ]),
    ).toThrow("duplicate Record ID");
  });

  it("requires the planned Record ID header before live publication", () => {
    expect(() => importGoogleSheetMainTable([["Title"], ["A title"]])).toThrow(
      "requires an immutable Record ID column",
    );
  });
});
