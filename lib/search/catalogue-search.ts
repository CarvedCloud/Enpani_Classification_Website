import type { SearchQuery } from "@/lib/data/repositories/audio-repository";
import type { PublicAudio } from "@/lib/domain/audio";

export type SearchFacetOptions = {
  mainCategories: string[];
  subcategories: string[];
};

export type ResolvedSearchQuery = Pick<
  SearchQuery,
  | "mainCategory"
  | "subcategory"
  | "numberFrom"
  | "numberTo"
  | "dateFrom"
  | "dateTo"
> & {
  query: string;
  sort: "relevance" | "title-asc";
};

function optionalQueryValue(
  value: string | string[] | undefined,
): string | undefined {
  const firstValue = Array.isArray(value) ? value[0] : value;
  return firstValue?.trim() || undefined;
}

/** Normalize only the search index, never the source/display content. */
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
  return {
    query: optionalQueryValue(query.q) ?? "",
    mainCategory: optionalQueryValue(query.mainCategory),
    subcategory: optionalQueryValue(query.subcategory),
    numberFrom: optionalQueryValue(query.numberFrom),
    numberTo: optionalQueryValue(query.numberTo),
    dateFrom: optionalQueryValue(query.dateFrom),
    dateTo: optionalQueryValue(query.dateTo),
    sort:
      optionalQueryValue(query.sort) === "title-asc"
        ? "title-asc"
        : "relevance",
  };
}

/** Retain filters across pagination and form submissions. */
export function searchPageHref(
  query: ResolvedSearchQuery,
  page = 1,
  base = "/search",
): string {
  const params = new URLSearchParams();
  if (query.query) params.set("q", query.query);
  for (const key of [
    "mainCategory",
    "subcategory",
    "numberFrom",
    "numberTo",
    "dateFrom",
    "dateTo",
  ] as const) {
    if (query[key]) params.set(key, query[key]);
  }
  if (query.sort !== "relevance") params.set("sort", query.sort);
  if (page > 1) params.set("page", String(page));
  return `${base}${params.size ? `?${params}` : ""}`;
}

export function parseAudioNumber(
  value: string | undefined,
): number | undefined {
  if (!value || !/^\d+$/.test(value.trim())) return undefined;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : undefined;
}

/** Accept unambiguous calendar days only; never guess locale-specific dates. */
export function publicationDateKey(
  value: string | undefined,
): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
    ? value
    : undefined;
}

export function hasPublicationDates(audios: readonly PublicAudio[]): boolean {
  return audios.some((audio) => Boolean(publicationDateKey(audio.publishedAt)));
}

export function searchValidationErrors(
  query: SearchQuery,
  datesAvailable = true,
): string[] {
  const errors: string[] = [];
  for (const [label, value] of [
    ["From EnPani Number", query.numberFrom],
    ["To EnPani Number", query.numberTo],
  ] as const) {
    if (value && parseAudioNumber(value) === undefined)
      errors.push(`${label} must be a non-negative whole number.`);
  }
  if (
    query.numberFrom &&
    query.numberTo &&
    Number(query.numberFrom) > Number(query.numberTo)
  ) {
    errors.push("From EnPani Number must not exceed To EnPani Number.");
  }
  for (const [label, value] of [
    ["Date From", query.dateFrom],
    ["Date To", query.dateTo],
  ] as const) {
    if (value && !publicationDateKey(value))
      errors.push(`${label} must be a valid calendar date (YYYY-MM-DD).`);
  }
  if (query.dateFrom && query.dateTo && query.dateFrom > query.dateTo)
    errors.push("Date From must not be after Date To.");
  if ((query.dateFrom || query.dateTo) && !datesAvailable)
    errors.push(
      "Date filtering is unavailable because the catalogue has no reliable publication dates.",
    );
  return errors;
}

type SearchField = { label: string; value: string };
// Cached per immutable imported record; garbage-collected when its Sheet snapshot expires.
const searchIndexes = new WeakMap<PublicAudio, SearchField[]>();

function searchableFields(audio: PublicAudio): SearchField[] {
  const cached = searchIndexes.get(audio);
  if (cached) return cached;
  const values: Array<[string, string | undefined]> = [
    ["EnPani number", audio.audioNumber],
    ["Title", audio.title],
    ["Translated title", audio.translatedTitle],
    ["Main Category", audio.mainCategory],
    ["Subcategory", audio.subcategory],
    ["Main Group", audio.mainGroup],
    ["Sub Group", audio.subGroup],
    ["Question", audio.question],
    ["Tags", audio.tags?.join(" ")],
    ["Speaker", audio.speaker],
    ["Language", audio.language],
    ["English Summary", audio.description],
    ["English Transcription", audio.englishTranscription],
    ["Tamil Transcription", audio.tamilTranscription],
    ["Scripture", audio.scripture],
    ["Occasion", audio.occasion],
    ["Publication date", audio.publishedAt],
    [
      "Collection",
      audio.collectionMemberships
        ?.map((m) => `${m.collectionName} ${m.partName}`)
        .join(" "),
    ],
  ];
  const fields = values
    .filter((pair): pair is [string, string] => Boolean(pair[1]))
    .map(([label, value]) => ({ label, value: normalizeSearchText(value) }));
  searchIndexes.set(audio, fields);
  return fields;
}

function queryTerms(query: string): string[] {
  const normalized = normalizeSearchText(query);
  return normalized
    .replace(/^en\s*pani\s+(?=\d+\b)/, "")
    .split(" ")
    .filter(Boolean);
}

export function matchingSearchFields(
  audio: PublicAudio,
  query: string,
): string[] {
  const terms = queryTerms(query);
  if (!terms.length) return [];
  return searchableFields(audio)
    .filter((field) => terms.some((term) => field.value.includes(term)))
    .map((field) => field.label);
}

export function searchAudios(
  audios: readonly PublicAudio[],
  query: ResolvedSearchQuery | SearchQuery,
): PublicAudio[] {
  if (searchValidationErrors(query).length) return [];
  const terms = queryTerms(query.query ?? "");
  const normalized = normalizeSearchText(query.query ?? "");
  const numberQuery = normalized.match(/^(?:en\s*pani\s+)?(\d+)$/)?.[1];
  const exactNumber = parseAudioNumber(numberQuery);
  const from = parseAudioNumber(query.numberFrom);
  const to = parseAudioNumber(query.numberTo);
  const seen = new Set<string>();
  const results = audios.filter((audio) => {
    if (seen.has(audio.id)) return false;
    if (query.mainCategory && audio.mainCategory !== query.mainCategory)
      return false;
    if (query.subcategory && audio.subcategory !== query.subcategory)
      return false;
    if (from !== undefined || to !== undefined) {
      const number = parseAudioNumber(audio.audioNumber);
      if (
        number === undefined ||
        (from !== undefined && number < from) ||
        (to !== undefined && number > to)
      )
        return false;
    }
    if (query.dateFrom || query.dateTo) {
      const date = publicationDateKey(audio.publishedAt);
      if (
        !date ||
        (query.dateFrom && date < query.dateFrom) ||
        (query.dateTo && date > query.dateTo)
      )
        return false;
    }
    const fields = terms.length ? searchableFields(audio) : [];
    const isExact =
      exactNumber !== undefined &&
      parseAudioNumber(audio.audioNumber) === exactNumber;
    if (
      !isExact &&
      !terms.every((term) => fields.some((field) => field.value.includes(term)))
    )
      return false;
    seen.add(audio.id);
    return true;
  });
  return results.sort((left, right) => {
    if (exactNumber !== undefined) {
      const priority =
        Number(parseAudioNumber(right.audioNumber) === exactNumber) -
        Number(parseAudioNumber(left.audioNumber) === exactNumber);
      if (priority) return priority;
    }
    return query.sort === "title-asc"
      ? left.title.localeCompare(right.title, undefined, {
          sensitivity: "base",
          numeric: true,
        })
      : 0;
  });
}

function firstSeenValues(
  audios: readonly PublicAudio[],
  selector: (audio: PublicAudio) => string | undefined,
): string[] {
  return [
    ...new Set(
      audios.map(selector).filter((value): value is string => Boolean(value)),
    ),
  ];
}

export function buildSearchFacetOptions(
  audios: readonly PublicAudio[],
): SearchFacetOptions {
  return {
    mainCategories: firstSeenValues(audios, (audio) => audio.mainCategory),
    subcategories: firstSeenValues(audios, (audio) => audio.subcategory),
  };
}
