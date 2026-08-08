import { describe, expect, it } from "vitest";

import { localCollectionRepository } from "@/lib/data/local/local-collection-repository";

describe("LocalCollectionRepository", () => {
  it("returns no collections until approved editorial mappings are supplied", async () => {
    await expect(localCollectionRepository.getAll()).resolves.toEqual([]);
    await expect(
      localCollectionRepository.getBySlug("not-supplied"),
    ).resolves.toBeNull();
  });
});
