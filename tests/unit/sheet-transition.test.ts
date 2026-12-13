import { expect, it, vi } from "vitest";
import { readSheetVideos } from "@/lib/videos/sheet-videos";
import { processLibraryValues } from "@/lib/data/google/live-enpani-library";
import { readFileSync } from "node:fs";
import { parseLibraryWorkbook } from "@/lib/data/google/library-workbook";
import { mediaIntroduction, publicMediaGroups } from "@/lib/videos/sheet-media";

it.skipIf(!process.env.ENPANI_RECOVERY_WORKBOOK)(
  "imports the current live workbook without losing either tab",
  () => {
    const { mainTable, groupHeadings } = parseLibraryWorkbook(
      new Uint8Array(readFileSync(process.env.ENPANI_RECOVERY_WORKBOOK!)),
    );
    const data = processLibraryValues(mainTable, groupHeadings);
    expect(data.audios.some((audio) => audio.audioNumber === "4017")).toBe(
      true,
    );
    expect(data.collections.length).toBeGreaterThan(5);
    expect(
      data.videos.some((video) => video.groupKey === "library introduction"),
    ).toBe(true);
    expect(
      mediaIntroduction(publicMediaGroups(data.media.groups))?.assets.length,
    ).toBeGreaterThan(0);
    console.info(
      "Recovery workbook:",
      data.audios.length,
      "Enpanis,",
      data.collections.length,
      "journeys,",
      data.videos.length,
      "supported video rows",
    );
  },
);

const main = [
  ["EnPani #", "Title", "Main Category"],
  ["4017", "New Enpani", "Dharma"],
];
const makeHeadings = (headings: string[], values: string[]) => {
  const header = Array<string>(50).fill("");
  header[0] = "Subcategories - Named ranges";
  header[34] = "Collection Name";
  header[35] = "Collection Parts";
  const row = Array<string>(50).fill("");
  row[0] = "Dharma";
  row[34] = "A fresh collection";
  row[35] = "A planned part";
  return [
    [...header, ...headings],
    [...row, ...values],
  ];
};
const legacy = [
  "Video Details",
  "Video Link",
  "Video Thumbnail",
  "Video Group",
  "Related Content Link",
];
const revised = [
  "Media Description",
  "Media Links",
  "Media Thumbnail",
  "Media Group",
  "Media Subgroup",
  "Related Content Link",
];
const video = [
  "Intro [Fresh description]",
  "https://youtu.be/AAAAAAAAAAA",
  "",
  "Library Introduction (featured)",
];

it("accepts the live hybrid headings, imports both tabs, and reads BD rather than BC as the link", () => {
  const headings = makeHeadings(
    [...legacy.slice(0, 4), "Media Subrgroup", "Related Content Link"],
    [...video, "Intro topic", "/categories"],
  );
  const data = processLibraryValues(main, headings);
  expect(data.audios[0]?.audioNumber).toBe("4017");
  expect(data.collections[0]?.name).toBe("A fresh collection");
  expect(data.videos[0]).toMatchObject({
    title: "Intro",
    description: "Fresh description",
    related: "/categories",
  });
  expect(
    mediaIntroduction(publicMediaGroups(data.media.groups))?.assets[0]?.kind,
  ).toBe("youtube");
});

it("keeps the introduction for either complete schema", () => {
  expect(
    readSheetVideos(makeHeadings(legacy, [...video, "/about"]))[0]?.related,
  ).toBe("/about");
  expect(
    readSheetVideos(
      makeHeadings(revised, [...video, "Intro topic", "/about"]),
    )[0]?.related,
  ).toBe("/about");
});

it("does not stall the catalogue or publish ambiguous media when headings are unrecognized", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    const data = processLibraryValues(
      main,
      makeHeadings(
        [...legacy.slice(0, 4), "Private status?"],
        [...video, "(hidden)"],
      ),
    );
    expect(data.audios[0]?.audioNumber).toBe("4017");
    expect(data.videos).toEqual([]);
    expect(warn).toHaveBeenCalled();
  } finally {
    warn.mockRestore();
  }
});

it("does not expose a hidden subgroup during transition", () => {
  const result = readSheetVideos(
    makeHeadings(revised, [...video, "Intro topic (hidden)", "/about"]),
  );
  expect(result[0]).toMatchObject({ hidden: true, featured: false });
});
