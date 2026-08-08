import type { SearchQuery } from "@/lib/data/repositories/audio-repository";
import type { PublicAudio } from "@/lib/domain/audio";

export type SearchFacetOptions = {
  mainCategories: string[];
  subcategories: string[];
  mainGroups: string[];
  subGroups: string[];
};

export type ResolvedSearchQuery = Pick<
  SearchQuery,
  "mainCategory" | "subcategory" | "mainGroup" | "subGroup"
> & {
  query: string;
  sort: "relevance" | "title-asc";
};

function optionalQueryValue(
  value: string | string[] | undefined,
): string | undefined {
  const firstValue = Array.isArray(value) ? value[0] : value;
  const trimmed = firstValue?.trim();
  return trimmed || undefined;
}

/** Normalizes only the search index; it never changes stored display text. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\p{P}\p{S}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function resolveSearchQuery(
  query: Record<string, string | string[] | undefined>,
): ResolvedSearchQuery {
  const sort = optionalQueryValue(query.sort);

  return {
    query: optionalQueryValue(query.q) ?? "",
    mainCategory: optionalQueryValue(query.mainCategory),
    subcategory: optionalQueryValue(query.subcategory),
    mainGroup: optionalQueryValue(query.mainGroup),
    subGroup: optionalQueryValue(query.subGroup),
    sort: sort === "title-asc" ? "title-asc" : "relevance",
  };
}

function searchableText(audio: PublicAudio): string {
  return normalizeSearchText(
    [
      audio.title,
      audio.translatedTitle,
      audio.mainCategory,
      audio.subcategory,
      audio.mainGroup,
      audio.subGroup,
      audio.question,
      ...audio.tags,
      audio.speaker,
      audio.language,
      audio.description,
      audio.scripture,
      audio.occasion,
    ]
      .filter((value): value is string => Boolean(value))
      .join(" "),
  );
}

function matchesQuery(audio: PublicAudio, query: string): boolean {
  const terms = normalizeSearchText(query).split(" ").filter(Boolean);

  if (!terms.length) {
    return true;
  }

  const index = searchableText(audio);
  return terms.every((term) => index.includes(term));
}

function matchesFilters(
  audio: PublicAudio,
  query: ResolvedSearchQuery,
): boolean {
  return (
    (!query.mainCategory || audio.mainCategory === query.mainCategory) &&
    (!query.subcategory || audio.subcategory === query.subcategory) &&
    (!query.mainGroup || audio.mainGroup === query.mainGroup) &&
    (!query.subGroup || audio.subGroup === query.subGroup)
  );
}

export function searchAudios(
  audios: readonly PublicAudio[],
  query: ResolvedSearchQuery | SearchQuery,
): PublicAudio[] {
  const resolvedQuery: ResolvedSearchQuery = {
    query: query.query ?? "",
    mainCategory: query.mainCategory,
    subcategory: query.subcategory,
    mainGroup: query.mainGroup,
    subGroup: query.subGroup,
    sort: query.sort === "title-asc" ? "title-asc" : "relevance",
  };
  const results = audios.filter(
    (audio) =>
      matchesQuery(audio, resolvedQuery.query) &&
      matchesFilters(audio, resolvedQuery),
  );

  if (resolvedQuery.sort !== "title-asc") {
    return results;
  }

  return [...results].sort((left, right) =>
    left.title.localeCompare(right.title, undefined, {
      sensitivity: "base",
      numeric: true,
    }),
  );
}

function firstSeenValues(
  audios: readonly PublicAudio[],
  selector: (audio: PublicAudio) => string | undefined,
): string[] {
  const values = new Set<string>();

  for (const audio of audios) {
    const value = selector(audio);
    if (value) {
      values.add(value);
    }
  }

  return [...values];
}

export function buildSearchFacetOptions(
  audios: readonly PublicAudio[],
): SearchFacetOptions {
  return {
    mainCategories: firstSeenValues(audios, (audio) => audio.mainCategory),
    subcategories: firstSeenValues(audios, (audio) => audio.subcategory),
    mainGroups: firstSeenValues(audios, (audio) => audio.mainGroup),
    subGroups: firstSeenValues(audios, (audio) => audio.subGroup),
  };
}
