import { describe, expect, it } from "vitest";

import { parseLiveGroupHeadings } from "@/lib/data/google/live-enpani-library";
import { parsePublicGoogleSheetResponse } from "@/lib/data/google/public-enpani-sheet";
import type { PublicAudio } from "@/lib/domain/audio";

const audio: PublicAudio = {
  id: "audio-130",
  slug: "include-god-in-the-game-130",
  title: "Include God In The Game",
  tags: [],
  sources: [],
  audioNumber: "130",
  collectionMemberships: [
    {
      collectionName: "The Art of a Beautiful Family",
      partName: "1. The Purpose of Marriage",
      partOrder: "1.1",
    },
  ],
};

describe("public live Enpani library mapping", () => {
  it("recognises the real two-row Featured Audios headers in lossless exports", () => {
    const parsed = parseLiveGroupHeadings(
      [
        [
          "Subcategories - Named ranges",
          "Category config",
          "Collection Name",
          "Collection Parts",
          "Featured Audios",
          "Featured Audios",
          "Featured Audios",
        ],
        [
          "Main Category",
          "Bhagawan",
          "Family",
          "Marriage",
          "Enpani Numbers",
          "Enpani Title",
          "Video link",
        ],
        ["Bhagawan", "Bhakti", "", "", "130", "", "https://youtu.be/example"],
      ],
      [audio],
    );
    expect(parsed.featuredAudios[0]?.audio.audioNumber).toBe("130");
  });
  it("parses Google Visualization values without changing formatted Unicode text", () => {
    const response = parsePublicGoogleSheetResponse(
      '/*O_o*/ google.visualization.Query.setResponse({"status":"ok","table":{"cols":[{"label":"Title"}],"rows":[{"c":[{"v":"x","f":"தமிழ்"}]}]}});',
    );

    expect(response.table?.rows?.[0]?.c?.[0]?.f).toBe("தமிழ்");
  });

  it("uses explicit group-heading order, collection parts, and featured URLs", () => {
    const headings = parseLiveGroupHeadings(
      [
        [
          "Sections",
          "Subcategories - Named ranges -------->",
          "Featured category",
          "Collection Name",
          "Collection Parts --->",
          "Featured Audios\nEnpani Numbers",
          "Featured Audios\nEnpani Title",
          "Featured Audios\nVideo link",
        ],
        [
          "",
          "Main Category",
          "Bhagawan",
          "The Art of a Beautiful Family",
          "1. The Purpose of Marriage",
          "130",
          "",
          "https://youtu.be/example",
        ],
        ["", "Bhagawan", "Bhakti", "", "2. Mutual Understanding", "", "", ""],
      ],
      [audio],
    );

    expect(headings.taxonomyOrdering).toEqual({
      mainCategories: ["Bhagawan"],
      subcategoriesByMainCategory: { Bhagawan: ["Bhakti"] },
    });
    expect(headings.collections[0]?.parts[0]?.audioIds).toEqual(["audio-130"]);
    expect(headings.collections[0]?.parts).toHaveLength(2);
    expect(headings.featuredAudios).toMatchObject([
      { audio: { id: "audio-130" }, youtubeUrl: "https://youtu.be/example" },
    ]);
  });
});
