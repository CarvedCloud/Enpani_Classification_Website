import { expect, it } from "vitest";
import { processLibraryValues } from "@/lib/data/google/live-enpani-library";

const header = [
  "",
  "Title",
  "Translated",
  "Main Category",
  "Subcategory",
  "Audio link",
  "Video Link",
  "Collection Name",
  "Collection Part",
  "Collection Part Order",
  "Description",
];
const headings = [
  [
    "Subcategories - Named ranges",
    "Topic",
    "Collection Name",
    "Collection Parts",
  ],
  ["Main Category", "Dharma", "1. Journey (Subtitle) (new)", "1. First"],
  ["Dharma", "Practice", "", "2. Second"],
];
const row = (n: string, part = "First", listening = "1.1") => [
  n,
  `English ${n}`,
  "தமிழ்",
  "Dharma",
  "Practice",
  "",
  "",
  "Journey",
  part,
  listening,
  "Final summary",
];
it("rebuilds all indexes after additions, corrections, classifications, reassignments, and removals", () => {
  const original = row("3997");
  const revised = [...original];
  revised[1] = "Corrected English title";
  revised[3] = "Changed category";
  revised[4] = "Changed subcategory";
  revised[8] = "Second";
  const fresh = processLibraryValues([header, revised, row("4009")], headings);
  expect(fresh.audios).toHaveLength(2);
  expect(fresh.audios[0]).toMatchObject({
    title: "Corrected English title",
    mainCategory: "Changed category",
    subcategory: "Changed subcategory",
    sources: [],
  });
  expect(fresh.collections[0]?.parts.map((p) => p.audioIds.length)).toEqual([
    1, 1,
  ]);
  const removed = [...revised];
  removed[7] = "";
  removed[8] = "";
  expect(
    processLibraryValues(
      [header, removed],
      headings,
    ).collections[0]?.parts.every((p) => p.audioIds.length === 0),
  ).toBe(true);
});
it("handles newly inserted/renumbered parts, subtitles, NEW markers, and collection rearrangements", () => {
  const a = row("3997", "3. Second");
  a[7] = "99. JOURNEY (Different subtitle) (NEW)";
  const changed = [
    headings[0]!,
    ["Main Category", "Dharma", "2. Other", "1. Other part"],
    ["Dharma", "Practice", "42. Journey (New subtitle)", "1. First"],
    ["", "", "", "2. Inserted"],
    ["", "", "", "3. Second"],
  ];
  const content = processLibraryValues(
    [header, a, row("4009", "Inserted")],
    changed,
  );
  expect(content.collections.map((c) => c.name)).toEqual(["Other", "Journey"]);
  expect(content.collections[1]).toMatchObject({
    subtitle: "New subtitle",
    isNew: false,
  });
  expect(content.collections[1]?.parts.map((p) => p.audioIds.length)).toEqual([
    0, 1, 1,
  ]);
  expect(content.collections[1]?.slug).toBe(
    processLibraryValues([header, a], headings).collections[0]?.slug,
  );
});
