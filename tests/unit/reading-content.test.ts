import { describe, expect, it } from "vitest";
import { getWrittenSections, isReadable } from "@/lib/reading/written-content";
import type { PublicAudio } from "@/lib/domain/audio";

const base: PublicAudio = {
  id: "one",
  slug: "one",
  title: "A discourse",
  tags: [],
  sources: [],
};

describe("Sheet-authored reading content", () => {
  it.each([
    [{ description: "Summary" }, ["english-summary"]],
    [{ englishTranscription: "English" }, ["english-transcription"]],
    [{ tamilTranscription: "தமிழ்" }, ["tamil-transcription"]],
    [
      {
        description: "Summary",
        englishTranscription: "English",
        tamilTranscription: "தமிழ்",
      },
      ["english-summary", "english-transcription", "tamil-transcription"],
    ],
    [{}, []],
    [
      {
        description: " \n",
        englishTranscription: "\t",
        tamilTranscription: "",
      },
      [],
    ],
  ])(
    "includes exactly the available written sections for %j",
    (fields, ids) => {
      const audio = { ...base, ...fields };
      expect(getWrittenSections(audio).map((section) => section.id)).toEqual(
        ids,
      );
      expect(isReadable(audio)).toBe(ids.length > 0);
    },
  );

  it("preserves Unicode, paragraphs, literal markup and original content", () => {
    const content =
      "  தமிழ்\n\nSecond paragraph <script>alert(1)</script>\nLast line.  ";
    expect(
      getWrittenSections({ ...base, tamilTranscription: content })[0]?.content,
    ).toBe(content);
  });
});
