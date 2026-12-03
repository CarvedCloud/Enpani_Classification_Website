import { describe, expect, it } from "vitest";

import { getNewArrivals } from "@/lib/catalogue/new-arrivals";
import type { PublicAudio } from "@/lib/domain/audio";

function audio(id: string): PublicAudio {
  return { id, title: id, slug: id, audioNumber: id, tags: [], sources: [] };
}

describe("getNewArrivals", () => {
  it("sorts numerically before limiting regardless of physical rows", () => {
    const audios = ["2", "5", "1", "4", "3"].map(audio);

    expect(getNewArrivals(audios, 3).map((item) => item.id)).toEqual([
      "5",
      "4",
      "3",
    ]);
  });
  it("ignores invalid numbers, deduplicates, and stays unchanged after worksheet sorts", () => {
    const audios = [
      "99",
      "100",
      "1000",
      "1000",
      " ",
      "invalid",
      "1.5",
      "-1",
      "0",
    ].map(audio);
    const numbers = (items: PublicAudio[]) =>
      getNewArrivals(items).map((a) => a.audioNumber);
    expect(numbers(audios)).toEqual(["1000", "100", "99"]);
    expect(numbers([...audios].reverse())).toEqual(numbers(audios));
    expect(
      numbers([...audios].sort((a, b) => a.title.localeCompare(b.title))),
    ).toEqual(numbers(audios));
    expect(getNewArrivals(audios, 0)).toEqual([]);
    expect(
      getNewArrivals(
        Array.from({ length: 40 }, (_, i) => audio(String(3960 + i))),
      ).map((a) => a.audioNumber),
    ).toEqual(Array.from({ length: 20 }, (_, i) => String(3999 - i)));
  });

  it("does not fabricate entries when fewer than the requested limit exist", () => {
    expect(getNewArrivals([audio("1")], 20).map((item) => item.id)).toEqual([
      "1",
    ]);
  });
});
