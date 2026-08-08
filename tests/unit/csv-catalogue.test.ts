import { describe, expect, it } from "vitest";

import {
  getLocalImportedCatalogue,
  importMainTableCsv,
  STATIC_PLACEHOLDER_YOUTUBE_URL,
} from "@/lib/data/local/csv-catalogue";
import { toPublicAudio } from "@/lib/domain/audio";

const csv = `,Title,Translated,Main Category,Subcategory,,Main Group,Sub Group,Question,Tags,Comments,Volunteer Name,Checked by,,,,,,
42,"குழந்தை வளர்க்கும் பெற்றோர் கவனத்திற்கு","A title, with a comma",Special Messages,Parenting,,General,Children,,,Internal comment,Volunteer,Reviewer,,,,,,
,,,,,,,,,,,,,,,,,,`;

describe("importMainTableCsv", () => {
  it("maps only named audio columns while preserving exact Unicode", () => {
    const [audio] = importMainTableCsv(csv);

    expect(audio).toMatchObject({
      sourceRow: 2,
      sourceReference: "42",
      title: "குழந்தை வளர்க்கும் பெற்றோர் கவனத்திற்கு",
      translatedTitle: "A title, with a comma",
      mainCategory: "Special Messages",
      subcategory: "Parenting",
      mainGroup: "General",
      subGroup: "Children",
      sources: [
        {
          kind: "youtube",
          url: STATIC_PLACEHOLDER_YOUTUBE_URL,
          label: "Watch on YouTube (temporary placeholder)",
        },
      ],
    });
    expect(audio.editorial).toEqual({
      comments: "Internal comment",
      volunteerName: "Volunteer",
      checkedBy: "Reviewer",
    });
    expect(toPublicAudio(audio)).not.toHaveProperty("editorial");
  });

  it("imports the supplied snapshot while excluding its empty trailing rows", async () => {
    const catalogue = await getLocalImportedCatalogue();

    expect(catalogue).toHaveLength(3859);
    expect(catalogue.filter((audio) => audio.mainCategory)).toHaveLength(1397);
    expect(
      catalogue.find((audio) => audio.title === "Introduction"),
    ).toMatchObject({
      mainCategory: "Getting Started",
      subcategory: "Overview",
      sources: [{ kind: "youtube", url: STATIC_PLACEHOLDER_YOUTUBE_URL }],
    });
  });
});
