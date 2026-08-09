import type { PublicAudio } from "@/lib/domain/audio";

export type TaxonomySubcategory = {
  name: string;
  slug: string;
  audioCount: number;
};

export type TaxonomyCategory = {
  name: string;
  slug: string;
  audioCount: number;
  subcategories: TaxonomySubcategory[];
};

export type PrimaryTaxonomyOrdering = {
  mainCategories: readonly string[];
  subcategoriesByMainCategory: Readonly<Record<string, readonly string[]>>;
};

function identifierHash(value: string): string {
  let hash = 2166136261;

  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(36);
}

function routeFragment(value: string, fallback: string): string {
  const fragment = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("en")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);

  return fragment || fallback;
}

export function taxonomyValueSlug(
  value: string,
  fallback = "taxonomy",
): string {
  return `${routeFragment(value, fallback)}-${identifierHash(value)}`;
}

/**
 * Maintains the source's first-seen order and never merges values that only
 * look alike. For example, source spelling/casing variants stay separate.
 */
export function buildPrimaryTaxonomy(
  audios: readonly PublicAudio[],
  ordering?: PrimaryTaxonomyOrdering,
): TaxonomyCategory[] {
  const categoryAudios = new Map<string, PublicAudio[]>();

  for (const audio of audios) {
    if (!audio.mainCategory) {
      continue;
    }

    const audiosInCategory = categoryAudios.get(audio.mainCategory) ?? [];
    audiosInCategory.push(audio);
    categoryAudios.set(audio.mainCategory, audiosInCategory);
  }

  const sourceCategories = [...categoryAudios];
  const mainCategoryOrder = new Map(
    (ordering?.mainCategories ?? []).map((name, index) => [name, index]),
  );

  return sourceCategories
    .map(([name, audiosInCategory], sourceIndex) => ({
      name,
      audiosInCategory,
      sourceIndex,
    }))
    .sort(
      (left, right) =>
        (mainCategoryOrder.get(left.name) ?? Number.MAX_SAFE_INTEGER) -
          (mainCategoryOrder.get(right.name) ?? Number.MAX_SAFE_INTEGER) ||
        left.sourceIndex - right.sourceIndex,
    )
    .map(({ name, audiosInCategory }) => {
      const subcategoryAudios = new Map<string, PublicAudio[]>();
      const configuredSubcategoryOrder = new Map(
        (ordering?.subcategoriesByMainCategory[name] ?? []).map(
          (subcategoryName, index) => [subcategoryName, index],
        ),
      );

      for (const audio of audiosInCategory) {
        if (!audio.subcategory) {
          continue;
        }

        const audiosInSubcategory =
          subcategoryAudios.get(audio.subcategory) ?? [];
        audiosInSubcategory.push(audio);
        subcategoryAudios.set(audio.subcategory, audiosInSubcategory);
      }

      return {
        name,
        slug: taxonomyValueSlug(name, "category"),
        audioCount: audiosInCategory.length,
        subcategories: [...subcategoryAudios]
          .map(([subcategoryName, audiosInSubcategory], sourceIndex) => ({
            subcategoryName,
            audiosInSubcategory,
            sourceIndex,
          }))
          .sort((left, right) => {
            return (
              (configuredSubcategoryOrder.get(left.subcategoryName) ??
                Number.MAX_SAFE_INTEGER) -
                (configuredSubcategoryOrder.get(right.subcategoryName) ??
                  Number.MAX_SAFE_INTEGER) ||
              left.sourceIndex - right.sourceIndex
            );
          })
          .map(({ subcategoryName, audiosInSubcategory }) => ({
            name: subcategoryName,
            slug: taxonomyValueSlug(subcategoryName, "subcategory"),
            audioCount: audiosInSubcategory.length,
          })),
      };
    });
}

export function findCategoryBySlug(
  categories: readonly TaxonomyCategory[],
  slug: string,
): TaxonomyCategory | undefined {
  return categories.find((category) => category.slug === slug);
}

export function findSubcategoryBySlug(
  category: TaxonomyCategory,
  slug: string | undefined,
): TaxonomySubcategory | undefined {
  return category.subcategories.find(
    (subcategory) => subcategory.slug === slug,
  );
}

export function getCategoryAudios(
  audios: readonly PublicAudio[],
  category: TaxonomyCategory,
  subcategory?: TaxonomySubcategory,
): PublicAudio[] {
  return audios.filter(
    (audio) =>
      audio.mainCategory === category.name &&
      (!subcategory || audio.subcategory === subcategory.name),
  );
}

export function paginateAudios<T>(
  items: readonly T[],
  requestedPage: string | undefined,
  pageSize = 16,
) {
  const parsedPage = Number.parseInt(requestedPage ?? "1", 10);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Number.isFinite(parsedPage)
    ? Math.min(Math.max(parsedPage, 1), totalPages)
    : 1;
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page,
    totalPages,
    totalItems: items.length,
  };
}
