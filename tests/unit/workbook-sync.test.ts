import { expect, it, vi } from "vitest";
import { zipSync, strToU8 } from "fflate";
import { parseLibraryWorkbook } from "@/lib/data/google/library-workbook";
import { readSheetMedia } from "@/lib/videos/sheet-media";
import {
  createSnapshotLoader,
  newestSnapshot,
  packSnapshot,
  unpackSnapshot,
} from "@/lib/data/google/library-snapshot";

function workbook(media = false) {
  return zipSync(
    Object.fromEntries(
      Object.entries({
        "xl/workbook.xml":
          '<workbook><sheets><sheet name="Main Table" r:id="r1"/><sheet name="Group Headings" r:id="r2"/></sheets></workbook>',
        "xl/_rels/workbook.xml.rels":
          '<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Target="worksheets/sheet2.xml"/></Relationships>',
        "xl/sharedStrings.xml":
          "<sst><si><t>Title</t></si><si><t>தமிழ்\nWisdom</t></si></sst>",
        "xl/worksheets/sheet1.xml": media
          ? '<worksheet><sheetData><row r="1"><c r="K1" t="inlineStr"><is><t>Special Category</t></is></c><c r="L1" t="inlineStr"><is><t>Special Reference</t></is></c></row><row r="2"><c r="K2" t="inlineStr"><is><t>Series</t></is></c><c r="L2"><v>4.10</v></c></row></sheetData></worksheet>'
          : '<worksheet><sheetData><row r="1"><c r="B1" t="s"><v>0</v></c></row><row r="2"><c r="A2"><v>3997.0</v></c><c r="B2" t="s"><v>1</v></c><c r="J2" t="inlineStr"><is><t>8_11</t></is></c></row></sheetData></worksheet>',
        "xl/worksheets/sheet2.xml": media
          ? '<worksheet><sheetData><row r="1"><c r="AY1" t="inlineStr"><is><t>Media Description</t></is></c><c r="AZ1" t="inlineStr"><is><t>Media Links</t></is></c><c r="BA1" t="inlineStr"><is><t>Media Thumbnail</t></is></c><c r="BB1" t="inlineStr"><is><t>Media Group</t></is></c><c r="BC1" t="inlineStr"><is><t>Media Subgroup</t></is></c></row><row r="2"><c r="BB2" t="inlineStr"><is><t>Series</t></is></c><c r="BC2"><v>4.10</v></c></row></sheetData></worksheet>'
          : '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Collection Name</t></is></c></row></sheetData></worksheet>',
      }).map(([k, v]) => [k, strToU8(v)]),
    ),
  );
}

it("reads both tabs atomically without mixed-type inference or Unicode loss", () => {
  const result = parseLibraryWorkbook(workbook());
  expect(result.mainTable[0]).toEqual(["", "Title"]);
  expect(result.mainTable[1]?.[0]).toBe("3997");
  expect(result.mainTable[1]?.[1]).toBe("தமிழ்\nWisdom");
  expect(result.mainTable[1]?.[9]).toBe("8_11");
  expect(result.groupHeadings[0]?.[0]).toBe("Collection Name");
  expect(() => parseLibraryWorkbook(new Uint8Array())).toThrow();
});

it("preserves and resolves a reference with trailing zeroes on both worksheets", () => {
  const { mainTable, groupHeadings } = parseLibraryWorkbook(workbook(true));
  expect(mainTable[1]?.[11]).toBe("4.10");
  const media = readSheetMedia(groupHeadings, mainTable, [
    { sourceRow: 2, id: "audio" },
  ]);
  expect(media.groups[0]?.subgroups[0]).toMatchObject({
    name: "4.10",
    audioIds: ["audio"],
  });
});

it("compresses large snapshots well below the Next cache limit and round-trips all content", () => {
  const data = { text: "தமிழ்\nlong content ".repeat(200000) };
  const packed = packSnapshot(data);
  expect(JSON.stringify(packed).length).toBeLessThan(2 * 1024 * 1024);
  expect(unpackSnapshot(packed)).toEqual(data);
});

it("coalesces concurrent refreshes, retains successful data on failure, and retries later", async () => {
  let finish!: (v: number) => void;
  const fetcher = vi.fn(
    () =>
      new Promise<number>((resolve) => {
        finish = resolve;
      }),
  );
  const load = createSnapshotLoader(fetcher);
  const a = load();
  const b = load();
  finish(2);
  expect(await a).toBe(2);
  expect(await b).toBe(2);
  expect(fetcher).toHaveBeenCalledTimes(1);
  fetcher.mockRejectedValueOnce(new Error("temporary failure"));
  await expect(load()).rejects.toThrow("temporary failure");
  fetcher.mockResolvedValueOnce(3);
  expect(await load()).toBe(3);
});

it("does not replace a newer accepted snapshot with an older cached result over repeated cycles", () => {
  let latest = { syncedAt: "2026-12-06T01:00:00Z", revision: 1 };
  for (let i = 2; i <= 5; i++) {
    latest = newestSnapshot(latest, {
      syncedAt: `2026-12-06T0${i}:00:00Z`,
      revision: i,
    });
    latest = newestSnapshot(latest, {
      syncedAt: "2026-12-06T01:00:00Z",
      revision: 1,
    });
    expect(latest.revision).toBe(i);
  }
});
