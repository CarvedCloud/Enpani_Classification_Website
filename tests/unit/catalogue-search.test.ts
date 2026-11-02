import { describe, expect, it } from "vitest";

import type { PublicAudio } from "@/lib/domain/audio";
import {
  buildSearchFacetOptions,
  normalizeSearchText,
  resolveSearchQuery,
  searchAudios,
  searchPageHref,
  searchValidationErrors,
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
  const numbered: PublicAudio[] = [
    {
      id: "mention",
      slug: "mention",
      title: "A mention of 3759",
      audioNumber: "10",
      tags: [],
      sources: [],
    },
    {
      id: "exact",
      slug: "exact",
      title: "நாம் எடுத்த காரியம்",
      translatedTitle: "The Power of Dharma",
      audioNumber: "3759",
      tags: ["Devotion"],
      sources: [],
      mainCategory: "The Bigger Picture",
      subcategory: "Power of Dharma",
      description: "Opening\n\n" + "word ".repeat(3000) + "concluding wisdom",
      englishTranscription: "Complete English discourse",
      tamilTranscription: "முழு தமிழ் உரை",
    },
  ];

  it.each(["3759", "#3759", "EnPani 3759", "enpani #3759"])(
    "prioritizes the exact audio number for %s",
    (query) => {
      expect(
        searchAudios(numbered, { query }).map((audio) => audio.id)[0],
      ).toBe("exact");
    },
  );

  it.each([
    "undertaking",
    "நாம்",
    "DHARMA",
    "concluding wisdom",
    "English discourse",
    "தமிழ் உரை",
    "Bigger Picture",
    "Power of Dharma",
    "devot",
  ])("searches full public fields for %s", (query) => {
    const records = numbered.map((audio) =>
      audio.id === "exact"
        ? { ...audio, translatedTitle: "The undertaking and Dharma" }
        : audio,
    );
    expect(searchAudios(records, { query }).map((audio) => audio.id)).toEqual([
      "exact",
    ]);
  });

  it("deduplicates by record identity without merging distinct rows sharing a number", () => {
    expect(
      searchAudios(
        [numbered[1]!, numbered[1]!, { ...numbered[1]!, id: "distinct" }],
        { query: "3759" },
      ).map((audio) => audio.id),
    ).toEqual(["exact", "distinct"]);
  });

  const ranged: PublicAudio[] = ["49", "50", "75", "100", "101", undefined].map(
    (audioNumber, i) => ({
      id: String(i),
      slug: String(i),
      title: "Dharma",
      audioNumber,
      tags: [],
      sources: [],
      publishedAt: [
        "2026-03-31",
        "2026-04-01",
        "2026-07-15",
        "2026-10-31",
        "2026-11-01",
        undefined,
      ][i],
    }),
  );

  it("applies numeric inclusive and open-ended ranges", () => {
    expect(
      searchAudios(ranged, { numberFrom: "50", numberTo: "100" }).map(
        (a) => a.audioNumber,
      ),
    ).toEqual(["50", "75", "100"]);
    expect(
      searchAudios(ranged, { numberTo: "50" }).map((a) => a.audioNumber),
    ).toEqual(["49", "50"]);
    expect(
      searchAudios(ranged, { numberFrom: "100" }).map((a) => a.audioNumber),
    ).toEqual(["100", "101"]);
    expect(searchAudios(ranged, { numberFrom: "100", numberTo: "50" })).toEqual(
      [],
    );
    expect(searchAudios(ranged, { numberFrom: "no" })).toEqual([]);
  });

  it("retains all advanced filters across pagination URLs and reports invalid input", () => {
    const query = resolveSearchQuery({
      q: "Dharma",
      numberFrom: "50",
      numberTo: "100",
      dateFrom: "2026-04-01",
      dateTo: "2026-10-31",
      mainCategory: "Festivals",
      subcategory: "Pongal",
    });
    expect(searchPageHref(query, 2)).toBe(
      "/search?q=Dharma&mainCategory=Festivals&subcategory=Pongal&numberFrom=50&numberTo=100&dateFrom=2026-04-01&dateTo=2026-10-31&page=2",
    );
    expect(searchValidationErrors(query, false)).toContain(
      "Date filtering is unavailable because the catalogue has no reliable publication dates.",
    );
    for (const numberFrom of ["-1", "5.5", "Infinity", "1e3"])
      expect(searchAudios(ranged, { numberFrom })).toEqual([]);
  });

  it("combines all filter types without broadening the selected taxonomy", () => {
    const records = ranged.map((a) => ({
      ...a,
      mainCategory: a.audioNumber === "75" ? "Festivals" : "Other",
      subcategory: "Pongal",
    }));
    expect(
      searchAudios(records, {
        query: "dharma",
        mainCategory: "Festivals",
        subcategory: "Pongal",
        numberFrom: "50",
        numberTo: "100",
        dateFrom: "2026-04-01",
        dateTo: "2026-10-31",
      }).map((a) => a.audioNumber),
    ).toEqual(["75"]);
    expect(
      searchAudios(numbered, { query: "3759", sort: "title-asc" })[0]?.id,
    ).toBe("exact");
  });

  it("searches the complete content of thousands of records before pagination", () => {
    const records: PublicAudio[] = Array.from({ length: 6000 }, (_, i) => ({
      id: String(i),
      slug: String(i),
      title: "A discourse",
      audioNumber: String(i + 1),
      description: "Opening\n\n" + "Wisdom ".repeat(100),
      tags: [],
      sources: [],
      englishTranscription: i === 5999 ? "A final hidden sentence" : undefined,
    }));
    expect(
      searchAudios(records, { query: "hidden sentence" }).map(
        (a) => a.audioNumber,
      ),
    ).toEqual(["6000"]);
  });

  it("combines dates, numbers, text and taxonomy inclusively, ignoring missing dates safely", () => {
    expect(
      searchAudios(ranged, {
        dateFrom: "2026-04-01",
        dateTo: "2026-10-31",
      }).map((a) => a.audioNumber),
    ).toEqual(["50", "75", "100"]);
    expect(
      searchAudios(ranged, {
        query: "dharma",
        numberFrom: "75",
        numberTo: "100",
        dateFrom: "2026-04-01",
        dateTo: "2026-10-31",
      }).map((a) => a.audioNumber),
    ).toEqual(["75", "100"]);
    expect(
      searchAudios(ranged, { dateTo: "2026-04-01" }).map((a) => a.audioNumber),
    ).toEqual(["49", "50"]);
    expect(
      searchAudios(ranged, { dateFrom: "2026-10-31" }).map(
        (a) => a.audioNumber,
      ),
    ).toEqual(["100", "101"]);
    expect(searchAudios(ranged, { dateFrom: "2026-02-30" })).toEqual([]);
    expect(
      searchAudios(ranged, { dateFrom: "2026-11-01", dateTo: "2026-04-01" }),
    ).toEqual([]);
  });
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
