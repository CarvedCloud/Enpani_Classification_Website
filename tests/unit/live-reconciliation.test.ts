import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parseLibraryWorkbook } from "@/lib/data/google/library-workbook";
import { processLibraryValues } from "@/lib/data/google/live-enpani-library";
import { getNewArrivals } from "@/lib/catalogue/new-arrivals";

// Independent reference matcher/sorter: do not reuse the production collection
// matcher or comparator when deciding what the source worksheet expects.
const clean = (v: unknown) =>
  String(v ?? "")
    .normalize("NFKC")
    .replace(/^\s*\d+\s*[.)]\s*/, "")
    .replace(/\s*\(new\)\s*$/i, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
const collection = (v: unknown) =>
  clean(v)
    .replace(/\s*\([^)]*\)$/, "")
    .trim();
const tuple = (v: unknown) =>
  /^\d+(?:[._]\d+)*$/.test(String(v).trim())
    ? String(v).trim().split(/[._]/).map(Number)
    : [Number.MAX_SAFE_INTEGER];
function order(a: readonly unknown[], b: readonly unknown[]) {
  const x = tuple(a[9]),
    y = tuple(b[9]);
  for (let i = 0; i < Math.max(x.length, y.length); i++)
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return Number(a[0]) - Number(b[0]);
}

it.skipIf(!process.env.ENPANI_WORKBOOK)(
  "reconciles every live journey part against worksheet rows and optionally rendered pages",
  async () => {
    const values = parseLibraryWorkbook(
      new Uint8Array(readFileSync(process.env.ENPANI_WORKBOOK!)),
    );
    const content = processLibraryValues(
      values.mainTable,
      values.groupHeadings,
    );
    expect(content.featuredAudios.length).toBeGreaterThan(0);
    const rows = values.mainTable
      .slice(1)
      .filter((r) => String(r[1] ?? "").trim());
    const byId = new Map(content.audios.map((a) => [a.id, a]));
    const report = [];
    for (const c of content.collections) {
      let doc: Document | undefined;
      if (process.env.ENPANI_RECONCILE_URL) {
        const response = await fetch(
          `${process.env.ENPANI_RECONCILE_URL}/collections/${c.slug}`,
          { cache: "no-store" },
        );
        expect(response.ok).toBe(true);
        doc = new DOMParser().parseFromString(
          await response.text(),
          "text/html",
        );
      }
      for (const p of c.parts) {
        const expected = [
          ...new Set(
            rows
              .filter(
                (r) =>
                  collection(r[7]) === collection(c.name) &&
                  clean(r[8]) === clean(p.name),
              )
              .sort(order)
              .map((r) => String(r[0])),
          ),
        ];
        const actual = doc
          ? [
              ...doc
                .getElementById(`part-${p.id}`)!
                .querySelectorAll(".audio-number"),
            ].map((e) => e.textContent!.replace(/^Enpani\s*#/, "").trim())
          : p.audioIds.map((id) => byId.get(id)!.audioNumber!);
        const missing = expected.filter((n) => !actual.includes(n));
        const unexpected = actual.filter((n) => !expected.includes(n));
        const duplicates = actual.filter((n, i) => actual.indexOf(n) !== i);
        report.push({
          collection: c.name,
          part: p.name,
          expected,
          actual,
          missing,
          unexpected,
          duplicates,
          orderMatches: JSON.stringify(actual) === JSON.stringify(expected),
        });
      }
    }
    writeFileSync(
      process.env.ENPANI_RECONCILE_REPORT ??
        "/private/tmp/enpani-reconciliation.json",
      JSON.stringify(
        {
          capturedAt: new Date().toISOString(),
          website: process.env.ENPANI_RECONCILE_URL ?? "data projection",
          recordCount: content.audios.length,
          parts: report,
          newArrivals: getNewArrivals(content.audios).map((a) => a.audioNumber),
        },
        null,
        2,
      ),
    );
    expect(report).toHaveLength(37);
    for (const p of report) {
      expect(p.missing, p.part).toEqual([]);
      expect(p.unexpected, p.part).toEqual([]);
      expect(p.duplicates, p.part).toEqual([]);
      expect(p.orderMatches, p.part).toBe(true);
    }
    expect(
      report.find((p) => p.part.startsWith("In His Hands"))?.actual,
    ).toHaveLength(11);
    expect(
      report.find((p) => p.part === "Completing What We Begin")?.actual,
    ).toHaveLength(7);
    expect(
      report.find((p) => p.part.startsWith("Effort, Grace"))?.actual,
    ).toHaveLength(8);
    expect(
      report.find((p) => p.part.startsWith("Overcoming Obstacles"))?.actual,
    ).toContain("3997");
    const numbers = (audios: typeof content.audios) =>
      getNewArrivals(audios).map((a) => a.audioNumber);
    for (const rearranged of [
      [...content.audios].reverse(),
      [...content.audios].sort((a, b) =>
        (a.mainCategory ?? "").localeCompare(b.mainCategory ?? ""),
      ),
      [...content.audios].sort((a, b) =>
        (a.subcategory ?? "").localeCompare(b.subcategory ?? ""),
      ),
    ])
      expect(numbers(rearranged)).toEqual(numbers(content.audios));
    console.info(
      `Reconciled ${content.collections.length} collections / ${report.length} parts / ${report.reduce((n, p) => n + p.actual.length, 0)} memberships; latest ${numbers(content.audios)[0]}.`,
    );
  },
  120000,
);
