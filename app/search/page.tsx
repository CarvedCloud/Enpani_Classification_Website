import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";

import { SearchControls } from "@/components/search/search-controls";
import { AudioList } from "@/components/taxonomy/audio-list";
import { catalogueRepository } from "@/lib/data/catalogue-repository";
import {
  buildSearchFacetOptions,
  resolveSearchQuery,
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

function searchHref(query: ResolvedSearchQuery, page?: number): Route {
  const params = new URLSearchParams();

  if (query.query) params.set("q", query.query);
  if (query.mainCategory) params.set("mainCategory", query.mainCategory);
  if (query.subcategory) params.set("subcategory", query.subcategory);
  if (query.mainGroup) params.set("mainGroup", query.mainGroup);
  if (query.subGroup) params.set("subGroup", query.subGroup);
  if (query.sort !== "relevance") params.set("sort", query.sort);
  if (page && page > 1) params.set("page", String(page));

  const suffix = params.size ? `?${params.toString()}` : "";
  return `/search${suffix}` as Route;
}

function resultHeading(query: ResolvedSearchQuery): string {
  if (query.query) {
    return `Results for “${query.query}”`;
  }

  if (
    query.mainCategory ||
    query.subcategory ||
    query.mainGroup ||
    query.subGroup
  ) {
    return "Filtered catalogue";
  }

  return "All catalogue audios";
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const rawSearchParams = await searchParams;
  const query = resolveSearchQuery(rawSearchParams);
  const [catalogue, results] = await Promise.all([
    catalogueRepository.getAll(),
    catalogueRepository.search(query),
  ]);
  const pagination = paginateAudios(results, firstValue(rawSearchParams.page));

  return (
    <main id="main-content" className="catalogue-page search-page">
      <header className="catalogue-hero">
        <p className="eyebrow">Find a thread of wisdom</p>
        <h1 className="catalogue-title">Search the library</h1>
        <p className="catalogue-intro">
          Search across public catalogue metadata while keeping internal
          editorial information private.
        </p>
      </header>

      <section className="search-section" aria-label="Search and filters">
        <SearchControls
          facets={buildSearchFacetOptions(catalogue)}
          query={query}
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
          />
        ) : (
          <div className="empty-state">
            <p>No catalogue entries match this search.</p>
            <p>Try a shorter phrase, remove a filter, or browse all records.</p>
            <Link href="/search">Clear search and filters</Link>
          </div>
        )}

        {pagination.totalPages > 1 ? (
          <nav className="pagination" aria-label="Search result pages">
            {pagination.page > 1 ? (
              <Link href={searchHref(query, pagination.page - 1)}>
                Previous
              </Link>
            ) : (
              <span>Previous</span>
            )}
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            {pagination.page < pagination.totalPages ? (
              <Link href={searchHref(query, pagination.page + 1)}>Next</Link>
            ) : (
              <span>Next</span>
            )}
          </nav>
        ) : null}
      </section>
    </main>
  );
}
