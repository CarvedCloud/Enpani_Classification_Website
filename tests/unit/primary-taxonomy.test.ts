import { describe, expect, it } from "vitest";

import type { PublicAudio } from "@/lib/domain/audio";
import {
  buildPrimaryTaxonomy,
  findCategoryBySlug,
  getCategoryAudios,
  paginateAudios,
} from "@/lib/taxonomy/primary-taxonomy";

function audio(
  id: string,
  mainCategory?: string,
  subcategory?: string,
): PublicAudio {
  return {
    id,
    title: id,
    slug: id,
    tags: [],
    sources: [],
    mainCategory,
    subcategory,
  };
}

describe("buildPrimaryTaxonomy", () => {
  it("retains source values as separate categories and subcategories", () => {
    const catalogue = [
      audio("one", "Special Messages", "A word of caution"),
      audio("two", "Special messages", "A word of Caution"),
      audio("three", "Special Messages", "A word of Caution"),
      audio("unclassified"),
    ];

    const taxonomy = buildPrimaryTaxonomy(catalogue);

    expect(taxonomy.map((category) => category.name)).toEqual([
      "Special Messages",
      "Special messages",
    ]);
    expect(
      taxonomy[0]?.subcategories.map((subcategory) => subcategory.name),
    ).toEqual(["A word of caution", "A word of Caution"]);
    expect(taxonomy[0]?.audioCount).toBe(2);
  });

  it("filters a category by exact source values and paginates safely", () => {
    const catalogue = [
      audio("one", "Festivals", "Pongal"),
      audio("two", "Festivals", "Pongal"),
      audio("three", "Festivals", "Deepavali"),
    ];
    const taxonomy = buildPrimaryTaxonomy(catalogue);
    const festivals = findCategoryBySlug(taxonomy, taxonomy[0]?.slug ?? "");

    expect(festivals).toBeDefined();
    expect(
      getCategoryAudios(catalogue, festivals!).map((item) => item.id),
    ).toEqual(["one", "two", "three"]);
    expect(paginateAudios(["a", "b", "c"], "999", 2)).toMatchObject({
      items: ["c"],
      page: 2,
      totalPages: 2,
      totalItems: 3,
    });
  });

  it("uses supplied category and subcategory order without merging source values", () => {
    const taxonomy = buildPrimaryTaxonomy(
      [
        audio("one", "Second", "B"),
        audio("two", "First", "Z"),
        audio("three", "First", "A"),
      ],
      {
        mainCategories: ["First", "Second"],
        subcategoriesByMainCategory: { First: ["A", "Z"] },
      },
    );

    expect(taxonomy.map((category) => category.name)).toEqual([
      "First",
      "Second",
    ]);
    expect(
      taxonomy[0]?.subcategories.map((subcategory) => subcategory.name),
    ).toEqual(["A", "Z"]);
  });
});
