import { describe, expect, it } from "vitest";

import { mapMainTableRow } from "@/lib/data/mappers/main-table";
import { toPublicAudio } from "@/lib/domain/audio";

describe("mapMainTableRow", () => {
  it("keeps all written fields independent and preserves their exact whitespace", () => {
    const audio = mapMainTableRow(
      {
        Title: "Written wisdom",
        Description: "  Summary\n\nSecond paragraph.  ",
        "English Transcription": "Full English\nNext line\n\nLast paragraph.",
        "Tamil Transcription": "தமிழ் உரை\n\nஅடுத்த பத்தி",
      },
      5,
    );
    expect(toPublicAudio(audio)).toMatchObject({
      description: "  Summary\n\nSecond paragraph.  ",
      englishTranscription: "Full English\nNext line\n\nLast paragraph.",
      tamilTranscription: "தமிழ் உரை\n\nஅடுத்த பத்தி",
    });
    const englishOnly = mapMainTableRow(
      { Title: "English only", "English Transcription": "Full text" },
      6,
    );
    expect(englishOnly.description).toBeUndefined();
  });
  it("preserves Unicode and source classification values exactly", () => {
    const audio = mapMainTableRow(
      {
        Title: "குழந்தை வளர்க்கும் பெற்றோர் கவனத்திற்கு",
        Translated: "A note for parents",
        "Main Category": "Spiritality Made Simple",
        Subcategory: "God ",
        "Main Group": "Sanatana Dharma ",
        "Sub Group": "Current Events",
        Tags: "Dharma, குடும்பம் ",
        "Volunteer Name": "A volunteer",
      },
      2486,
    );

    expect(audio.title).toBe("குழந்தை வளர்க்கும் பெற்றோர் கவனத்திற்கு");
    expect(audio.mainCategory).toBe("Spiritality Made Simple");
    expect(audio.subcategory).toBe("God");
    expect(audio.mainGroup).toBe("Sanatana Dharma");
    expect(audio.tags).toEqual(["Dharma", "குடும்பம்"]);
    expect(audio.sources).toEqual([]);
  });

  it("uses an immutable Record ID when present and keeps editorial fields private", () => {
    const sourceRow = {
      "Record ID": "ENP-00042",
      Title: "A source-aware title",
      "Volunteer Name": "Internal volunteer",
      "Checked by": "Internal reviewer",
    };

    const first = mapMainTableRow(sourceRow, 42);
    const moved = mapMainTableRow(sourceRow, 99);
    const publicAudio = toPublicAudio(first);

    expect(first.id).toBe(moved.id);
    expect(first.sourceRecordId).toBe("ENP-00042");
    expect(publicAudio).not.toHaveProperty("editorial");
    expect(publicAudio).not.toHaveProperty("sourceRow");
  });

  it("uses a deterministic source-row fallback until Record ID is available", () => {
    const row = { Title: "A title without a persistent identifier" };

    expect(mapMainTableRow(row, 10).id).toBe(mapMainTableRow(row, 10).id);
    expect(mapMainTableRow(row, 10).id).not.toBe(mapMainTableRow(row, 11).id);
  });

  it("maps the live Sheet's Audio link and Video link enrichment fields", () => {
    const audio = mapMainTableRow(
      {
        Title: "A source-backed Enpani",
        "Audio link": "https://media.example.org/enpani.mp3",
        "Video link": "https://youtu.be/ABCDEFGHIJK",
      },
      12,
    );

    expect(audio.sources).toMatchObject([
      { kind: "direct-audio", url: "https://media.example.org/enpani.mp3" },
      { kind: "youtube", url: "https://youtu.be/ABCDEFGHIJK" },
    ]);
  });
});
