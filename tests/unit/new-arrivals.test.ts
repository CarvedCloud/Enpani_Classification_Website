import { describe, expect, it } from "vitest";

import { getNewArrivals } from "@/lib/catalogue/new-arrivals";
import type { PublicAudio } from "@/lib/domain/audio";

function audio(id: string): PublicAudio {
  return { id, title: id, slug: id, tags: [], sources: [] };
}

describe("getNewArrivals", () => {
  it("takes the final source rows and presents the latest one first", () => {
    const audios = ["1", "2", "3", "4", "5"].map(audio);

    expect(getNewArrivals(audios, 3).map((item) => item.id)).toEqual([
      "5",
      "4",
      "3",
    ]);
  });

  it("does not fabricate entries when fewer than the requested limit exist", () => {
    expect(getNewArrivals([audio("1")], 20).map((item) => item.id)).toEqual([
      "1",
    ]);
  });
});
