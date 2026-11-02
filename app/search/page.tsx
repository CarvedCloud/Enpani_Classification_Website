import type { Metadata } from "next";
import Link from "next/link";

import { SearchControls } from "@/components/search/search-controls";
import { ResultPagination } from "@/components/search/result-pagination";
import { AudioList } from "@/components/taxonomy/audio-list";
import { catalogueRepository } from "@/lib/data/catalogue-repository";
import {
  buildSearchFacetOptions,
  resolveSearchQuery,
  hasPublicationDates,
  searchAudios,
  searchValidationErrors,
  type ResolvedSearchQuery,
} from "@/lib/search/catalogue-search";
import { paginateAudios } from "@/lib/taxonomy/primary-taxonomy";

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = {
  title: "Search",
  description: "Search the Enpani spiritual audio catalogue.",
  robots: { index: false, follow: true },
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function resultHeading(query: ResolvedSearchQuery): string {
  if (query.query) {
    return `Results for “${query.query}”`;
  }

  if (
    query.mainCategory ||
    query.subcategory ||
    query.numberFrom ||
    query.numberTo ||
    query.dateFrom ||
    query.dateTo
  ) {
    return "Filtered catalogue";
  }

  return "All catalogue audios";
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const rawSearchParams = await searchParams;
  const query = resolveSearchQuery(rawSearchParams);
  const catalogue = await catalogueRepository.getAll();
  const datesAvailable = hasPublicationDates(catalogue);
  const errors = searchValidationErrors(query, datesAvailable);
  const results = errors.length ? [] : searchAudios(catalogue, query);
  const pagination = paginateAudios(results, firstValue(rawSearchParams.page));

  return (
    <main id="main-content" className="catalogue-page search-page">
      <header className="catalogue-hero">
        <p className="eyebrow">Find a thread of wisdom</p>
        <h1 className="catalogue-title">Search the library</h1>
        <p className="catalogue-intro">
          Find an EnPani by number, title, topic, summary or transcription.
        </p>
      </header>

      <section className="search-section" aria-label="Search and filters">
        <SearchControls
          facets={buildSearchFacetOptions(catalogue)}
          query={query}
          datesAvailable={datesAvailable}
          errors={errors}
        />
      </section>

      <section
        className="search-results-section"
        aria-labelledby="search-results-heading"
      >
        <div className="directory-heading-row">
          <div>
            <p className="audio-list-kicker">Catalogue results</p>
            <h2 id="search-results-heading" className="section-heading">
              {resultHeading(query)}
            </h2>
          </div>
          <p className="directory-count">{pagination.totalItems} audios</p>
        </div>

        {pagination.items.length ? (
          <AudioList
            audios={pagination.items}
            firstItemNumber={(pagination.page - 1) * 16 + 1}
            showTaxonomy
            searchQuery={query.query}
          />
        ) : (
          <div className="empty-state">
            <p>No catalogue entries match this search.</p>
            <p>Try a shorter phrase, remove a filter, or browse all records.</p>
            <Link href="/search">Clear search and filters</Link>
          </div>
        )}

        <ResultPagination
          query={query}
          page={pagination.page}
          totalPages={pagination.totalPages}
        />
      </section>
    </main>
  );
}
