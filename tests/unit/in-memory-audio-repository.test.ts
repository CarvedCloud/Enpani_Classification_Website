import { describe, expect, it } from "vitest";

import { InMemoryAudioRepository } from "@/lib/data/local/in-memory-audio-repository";
import type { PublicAudio } from "@/lib/domain/audio";

const audio: PublicAudio = {
  id: "audio_1",
  title: "Library fixture",
  slug: "library-fixture-audio-1",
  tags: [],
  sources: [],
};

describe("InMemoryAudioRepository", () => {
  it("returns public records by ID and slug", async () => {
    const repository = new InMemoryAudioRepository([audio]);

    await expect(repository.getById("audio_1")).resolves.toEqual(audio);
    await expect(repository.getBySlug("library-fixture-audio-1")).resolves.toEqual(audio);
    await expect(repository.getById("missing")).resolves.toBeNull();
  });
});
