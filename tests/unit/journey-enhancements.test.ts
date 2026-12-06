import { describe, it, expect } from "vitest";
import { buildLiveCollections } from "@/lib/collections/live-collections";
import {
  collectionPresentation,
  collectionMatchingKey,
  findCollectionBySlug,
  legacyCollectionSlug,
} from "@/lib/collections/collection-names";
import type { PublicAudio } from "@/lib/domain/audio";
import { collectionDiagnostics } from "@/lib/collections/collection-diagnostics";

const base = "The Art of a Beautiful Family";
const audio: PublicAudio = {
  id: "one",
  title: "தமிழ்",
  slug: "one",
  audioNumber: "130",
  tags: [],
  sources: [],
  collectionMemberships: [
    { collectionName: base, partName: "1. Marriage", partOrder: "1.2" },
  ],
};
describe("journey presentation and matching", () => {
  it("does not repeat an Enpani number when duplicate source rows map to the same part", () => {
    const duplicate = { ...audio, id: "duplicate-row" };
    expect(
      buildLiveCollections(
        [{ name: base, part: "Marriage" }],
        [audio, duplicate],
      )[0]?.parts[0]?.audioIds,
    ).toHaveLength(1);
  });
  it("reports duplicate orders and unmatched mappings without hiding media-less audios", () => {
    const members = [
      audio,
      { ...audio, id: "two", audioNumber: "131" },
      {
        ...audio,
        id: "orphan",
        audioNumber: "132",
        collectionMemberships: [{ collectionName: base, partName: "Unknown" }],
      },
    ];
    const collections = buildLiveCollections(
      [{ name: base, part: "Marriage" }],
      members,
    );
    expect(collections[0]?.parts[0]?.audioIds).toEqual(["one", "two"]);
    expect(collectionDiagnostics(collections, members)).toMatchObject({
      unmatched: [{ audioNumber: "132" }],
      duplicateOrders: [{ audioNumbers: ["130", "131"] }],
    });
  });
  it("compares mixed listening orders as integer tuples, not decimals", () => {
    const orders = ["8_11", "8.2", "8_10", "8.1", "8.9"];
    const members = orders.map((partOrder, i) => ({
      ...audio,
      id: String(i),
      audioNumber: String(i + 1),
      collectionMemberships: [
        { collectionName: base, partName: "Marriage", partOrder },
      ],
    }));
    expect(
      buildLiveCollections([{ name: base, part: "Marriage" }], members)[0]
        ?.parts[0]?.audioIds,
    ).toEqual(["3", "1", "4", "2", "0"]);
  });
  it.each([
    base,
    `1. ${base}`,
    `${base} (Rooted in Dharma)`,
    `1. ${base} (Rooted in Dharma)`,
    `1. ${base} (Rooted in Dharma) (NEW)`,
    ` 1. THE ART  OF A BEAUTIFUL FAMILY (Subtitle) (new) `,
  ])("preserves membership and stable identity for %s", (name) => {
    const original = buildLiveCollections(
      [{ name: base, part: "1. Marriage" }],
      [audio],
    )[0]!;
    const updated = buildLiveCollections(
      [{ name, part: "Marriage" }],
      [audio],
    )[0]!;
    expect(updated.id).toBe(original.id);
    expect(updated.slug).toBe(original.slug);
    expect(updated.parts[0]?.audioIds).toEqual(["one"]);
    expect(
      findCollectionBySlug([updated], legacyCollectionSlug(base))?.id,
    ).toBe(original.id);
  });
  it("separates subtitle and case-insensitive NEW, including nested parentheses", () => {
    expect(
      collectionPresentation(
        "2. Spiritual Growth (The Journey (Within)) (New)",
      ),
    ).toEqual({
      title: "Spiritual Growth",
      subtitle: "The Journey (Within)",
      isNew: true,
    });
    expect(collectionMatchingKey("2. Spiritual Growth (Words) (new)")).toBe(
      "spiritual growth",
    );
  });
  it("uses physical block order, retains empty collections and orders part/audio sequences", () => {
    const rows = [
      { name: "4. Fourth (new)", part: "" },
      { name: "1. Family", part: "2. Second" },
      { name: "", part: "1. First" },
      { name: "5. Empty", part: "1. Empty part" },
    ];
    const members = [
      {
        ...audio,
        id: "later",
        audioNumber: "131",
        collectionMemberships: [
          { collectionName: "family", partName: "First", partOrder: "1.2" },
        ],
      },
      {
        ...audio,
        id: "earlier",
        audioNumber: "130",
        collectionMemberships: [
          { collectionName: "Family", partName: "1. First", partOrder: "1.1" },
        ],
      },
    ];
    const result = buildLiveCollections(rows, members);
    expect(result.map((c) => c.name)).toEqual(["Fourth", "Family", "Empty"]);
    expect(result[0]?.parts).toEqual([]);
    expect(result[1]?.parts[1]?.audioIds).toEqual(["earlier", "later"]);
    const rearranged = buildLiveCollections(
      [rows[3]!, rows[0]!, rows[1]!, rows[2]!],
      members,
    );
    expect(rearranged.map((c) => c.name)).toEqual([
      "Empty",
      "Fourth",
      "Family",
    ]);
    expect(rearranged[2]?.parts).toEqual(result[1]?.parts);
  });
  it("rejects ambiguous collection/part keys instead of silently attaching records", () => {
    expect(() =>
      buildLiveCollections(
        [
          { name: "1. Family", part: "1. First" },
          { name: "2. FAMILY (Other)", part: "1. First" },
        ],
        [],
      ),
    ).toThrow(/Ambiguous collection/);
    expect(() =>
      buildLiveCollections(
        [
          { name: "Family", part: "1. First" },
          { name: "", part: "2. FIRST" },
        ],
        [],
      ),
    ).toThrow(/Ambiguous part/);
  });
  it("does not move featured data or require changes to independent memberships", () => {
    const member = {
      ...audio,
      collectionMemberships: [
        ...audio.collectionMemberships!,
        { collectionName: "Growth", partName: "Practice", partOrder: "3" },
      ],
    };
    const result = buildLiveCollections(
      [
        { name: base, part: "Marriage" },
        { name: "Growth", part: "1. Practice" },
      ],
      [member],
    );
    expect(result.map((c) => c.parts[0]?.audioIds)).toEqual([["one"], ["one"]]);
  });
});
