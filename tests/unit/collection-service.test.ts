import { describe, expect, it } from "vitest";

import {
  orderCollectionParts,
  orderCollections,
  parseCollections,
  resolveCollectionParts,
} from "@/lib/collections/collection-service";
import type { Collection } from "@/lib/domain/collection";
import type { PublicAudio } from "@/lib/domain/audio";

const firstCollection: Collection = {
  id: "journey-one",
  name: "A supplied collection",
  slug: "a-supplied-collection",
  sortOrder: 2,
  parts: [
    {
      id: "part-two",
      collectionId: "journey-one",
      name: "Second part",
      sortOrder: 2,
      audioIds: ["audio-two"],
    },
    {
      id: "part-one",
      collectionId: "journey-one",
      name: "First part",
      sortOrder: 1,
      audioIds: ["audio-one", "missing"],
    },
  ],
};

const audio = (id: string): PublicAudio => ({
  id,
  title: id,
  slug: id,
  tags: [],
  sources: [],
});

describe("collection service", () => {
  it("validates supplied editorial structures without inferring collection data", () => {
    expect(parseCollections([firstCollection])).toEqual([firstCollection]);
    expect(() =>
      parseCollections([
        {
          ...firstCollection,
          parts: [{ ...firstCollection.parts[0], collectionId: "wrong" }],
        },
      ]),
    ).toThrow("does not belong");
  });

  it("uses explicit collection and part ordering", () => {
    const ordered = orderCollections([
      firstCollection,
      { ...firstCollection, id: "journey-zero", slug: "zero", sortOrder: 1 },
    ]);

    expect(ordered.map((collection) => collection.id)).toEqual([
      "journey-zero",
      "journey-one",
    ]);
    expect(
      orderCollectionParts(firstCollection.parts).map((part) => part.id),
    ).toEqual(["part-one", "part-two"]);
  });

  it("resolves only explicit audio IDs and reports unresolved references", () => {
    const [firstPart] = resolveCollectionParts(firstCollection, [
      audio("audio-one"),
      audio("audio-two"),
    ]);

    expect(firstPart?.part.id).toBe("part-one");
    expect(firstPart?.audios.map((item) => item.id)).toEqual(["audio-one"]);
    expect(firstPart?.missingAudioIds).toEqual(["missing"]);
  });
});
