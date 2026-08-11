import { describe, expect, it } from "vitest";

import type { PublicAudio } from "@/lib/domain/audio";
import {
  buildSearchFacetOptions,
  normalizeSearchText,
  resolveSearchQuery,
  searchAudios,
} from "@/lib/search/catalogue-search";

const audios: PublicAudio[] = [
  {
    id: "tamil",
    title: "குழந்தை வளர்க்கும் பெற்றோர் கவனத்திற்கு",
    slug: "tamil",
    tags: ["குடும்பம்"],
    sources: [],
    mainCategory: "Special Messages",
    subcategory: "Parenting",
    mainGroup: "General",
    subGroup: "Children",
  },
  {
    id: "why",
    title: "Why? Why? Why?",
    slug: "why",
    tags: ["Dharma"],
    sources: [],
    question: "A question about dharma",
    mainCategory: "Special messages",
    subcategory: "A word of caution",
    mainGroup: "FAQ",
    subGroup: "Faq",
  },
  {
    id: "hidden-category",
    title: "A title without primary classification",
    slug: "hidden-category",
    tags: ["reflection"],
    sources: [],
    mainGroup: "Guidance",
  },
];

describe("catalogue search", () => {
  it("normalizes whitespace and punctuation for matching without changing source display values", () => {
    expect(normalizeSearchText("  Why?   Why? Why? ")).toBe("why why why");
    expect(
      searchAudios(audios, { query: "WHY why" }).map((audio) => audio.id),
    ).toEqual(["why"]);
  });

  it("matches Tamil Unicode and approved metadata fields", () => {
    expect(
      searchAudios(audios, { query: "பெற்றோர்" }).map((audio) => audio.id),
    ).toEqual(["tamil"]);
    expect(
      searchAudios(audios, { query: "dharma" }).map((audio) => audio.id),
    ).toEqual(["why"]);
    expect(
      searchAudios(audios, { query: "reflection" }).map((audio) => audio.id),
    ).toEqual(["hidden-category"]);
  });

  it("uses exact filter values and does not merge source variants", () => {
    expect(
      searchAudios(audios, { mainCategory: "Special Messages" }).map(
        (audio) => audio.id,
      ),
    ).toEqual(["tamil"]);
    expect(
      searchAudios(audios, { mainCategory: "Special messages" }).map(
        (audio) => audio.id,
      ),
    ).toEqual(["why"]);
  });

  it("preserves first-seen facet values and resolves safe URL parameters", () => {
    expect(buildSearchFacetOptions(audios).mainCategories).toEqual([
      "Special Messages",
      "Special messages",
    ]);
    expect(buildSearchFacetOptions(audios)).not.toHaveProperty("mainGroups");
    expect(buildSearchFacetOptions(audios)).not.toHaveProperty("subGroups");
    expect(
      resolveSearchQuery({ q: ["  Tamil ", "ignored"], sort: "unsupported" }),
    ).toEqual({ query: "Tamil", sort: "relevance" });
  });
});
