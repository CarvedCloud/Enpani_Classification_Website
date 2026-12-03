import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { parsePublicGoogleSheetResponse } from "@/lib/data/google/public-enpani-sheet";
import { importPublicEnpaniMainTable } from "@/lib/data/mappers/google-sheet-values";
import { parseLiveGroupHeadings } from "@/lib/data/google/live-enpani-library";
import { toPublicAudio } from "@/lib/domain/audio";
import { getNewArrivals } from "@/lib/catalogue/new-arrivals";

it.skipIf(!process.env.ENPANI_SNAPSHOT_DIR)(
  "checks downloaded read-only live snapshots and simulated Sheet reordering",
  () => {
    const dir = process.env.ENPANI_SNAPSHOT_DIR!;
    function values(name: string) {
      const data = parsePublicGoogleSheetResponse(
        readFileSync(`${dir}/enpani-journey-${name}.json`, "utf8"),
      ).table!;
      return [
        data.cols!.map((c) => c.label ?? ""),
        ...data.rows!.map((r) => (r.c ?? []).map((c) => c?.f ?? c?.v ?? "")),
      ];
    }
    const audios = importPublicEnpaniMainTable(values("main")).map(
      toPublicAudio,
    );
    const headings = values("headings");
    const result = parseLiveGroupHeadings(headings, audios);
    const family = result.collections.find(
      (c) => c.name === "The Art of a Beautiful Family",
    )!;
    const growth = result.collections.find(
      (c) => c.name === "The Art of Spiritual Growth",
    )!;
    expect(family.parts).toHaveLength(6);
    expect(growth.parts).toHaveLength(8);
    const count = (c: typeof family) =>
      c.parts.reduce((sum, p) => sum + p.audioIds.length, 0);
    expect(count(family)).toBeGreaterThan(0);
    expect(count(growth)).toBeGreaterThan(0);
    const col = headings[0]!.findIndex((h) =>
      String(h).includes("Collection Name"),
    );
    const renamed = headings.map((r, i) =>
      i && String(r[col]) === family.name
        ? r.map((v, j) =>
            j === col
              ? `1. ${family.name} (Rooted in Dharma, United in Love) (new)`
              : v,
          )
        : r,
    );
    const changed = parseLiveGroupHeadings(renamed, audios);
    expect(changed.collections.find((c) => c.id === family.id)?.parts).toEqual(
      family.parts,
    );
    expect(changed.featuredAudios).toEqual(result.featuredAudios);
    const numbers = (items: typeof audios) =>
      getNewArrivals(items).map((a) => a.audioNumber);
    expect(
      numbers(
        [...audios].sort((a, b) =>
          (a.mainCategory ?? "").localeCompare(b.mainCategory ?? ""),
        ),
      ),
    ).toEqual(numbers(audios));
    expect(
      numbers(
        [...audios].sort((a, b) =>
          (a.subcategory ?? "").localeCompare(b.subcategory ?? ""),
        ),
      ),
    ).toEqual(numbers(audios));
    expect(numbers([...audios].reverse())).toEqual(numbers(audios));
    console.info(
      `Live snapshot: ${audios.length} records; ${result.collections.length} collections; Family ${count(family)} audios / 6 parts; Growth ${count(growth)} audios / 8 parts; ${result.featuredAudios.length} featured links; latest #${numbers(audios)[0]}.`,
    );
  },
);
