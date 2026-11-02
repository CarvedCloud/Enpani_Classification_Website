import type { Metadata } from "next";
import { ArticleCard } from "@/components/reading/article-card";
import { SearchControls } from "@/components/search/search-controls";
import { ResultPagination } from "@/components/search/result-pagination";
import { catalogueRepository } from "@/lib/data/catalogue-repository";
import { isReadable } from "@/lib/reading/written-content";
import {
  buildSearchFacetOptions,
  hasPublicationDates,
  resolveSearchQuery,
  searchAudios,
  searchValidationErrors,
} from "@/lib/search/catalogue-search";
import { paginateAudios } from "@/lib/taxonomy/primary-taxonomy";

export const metadata: Metadata = {
  title: "Read & Reflect",
  description:
    "Read EnPani summaries and English and Tamil transcriptions, and return to the original discourses.",
};

export default async function ReadReflectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = resolveSearchQuery(params);
  const catalogue = await catalogueRepository.getAll();
  const articles = catalogue.filter(isReadable);
  const datesAvailable = hasPublicationDates(articles);
  const errors = searchValidationErrors(query, datesAvailable);
  const results = errors.length ? [] : searchAudios(articles, query);
  const page = Array.isArray(params.page) ? params.page[0] : params.page;
  const pagination = paginateAudios(results, page);

  return (
    <main id="main-content" className="catalogue-page reading-directory">
      <header className="catalogue-hero">
        <p className="eyebrow">Discover. Reflect. Practise.</p>
        <h1 className="catalogue-title">Read &amp; Reflect</h1>
        <p className="catalogue-intro">
          Take a moment with the wisdom of EnPani. Explore English summaries and
          English and Tamil transcriptions, alongside the original discourses.
        </p>
      </header>
      <section className="search-section" aria-label="Search written content">
        <SearchControls
          facets={buildSearchFacetOptions(articles)}
          query={query}
          action="/read-reflect"
          datesAvailable={datesAvailable}
          errors={errors}
        />
      </section>
      <section
        className="search-results-section"
        aria-labelledby="reading-results-heading"
      >
        <div className="directory-heading-row">
          <h2 id="reading-results-heading" className="section-heading">
            {query.query
              ? `Reflections for “${query.query}”`
              : "Explore the written library"}
          </h2>
          <p className="directory-count">{pagination.totalItems} EnPanis</p>
        </div>
        {pagination.items.length ? (
          <div className="reading-card-grid">
            {pagination.items.map((audio) => (
              <ArticleCard key={audio.id} audio={audio} query={query.query} />
            ))}
          </div>
        ) : (
          <p className="empty-state">
            No written entries match these filters. Try another search or clear
            the filters.
          </p>
        )}
        <ResultPagination
          query={query}
          page={pagination.page}
          totalPages={pagination.totalPages}
          base="/read-reflect"
        />
      </section>
    </main>
  );
}
