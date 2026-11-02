import type { Route } from "next";
import Link from "next/link";
import type {
  SearchFacetOptions,
  ResolvedSearchQuery,
} from "@/lib/search/catalogue-search";

type SearchControlsProps = {
  facets: SearchFacetOptions;
  query: ResolvedSearchQuery;
  action?: "/search" | "/read-reflect";
  datesAvailable?: boolean;
  errors?: string[];
};

function FilterSelect({
  id,
  label,
  options,
  value,
}: {
  id: keyof Pick<ResolvedSearchQuery, "mainCategory" | "subcategory">;
  label: string;
  options: string[];
  value?: string;
}) {
  return (
    <label className="search-filter-label" htmlFor={`search-${id}`}>
      <span>{label}</span>
      <select id={`search-${id}`} name={id} defaultValue={value ?? ""}>
        <option value="">All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SearchControls({
  facets,
  query,
  action = "/search",
  datesAvailable = false,
  errors = [],
}: SearchControlsProps) {
  const advancedActive = Boolean(
    query.numberFrom || query.numberTo || query.dateFrom || query.dateTo,
  );
  return (
    <form
      key={`${action}:${JSON.stringify(query)}`}
      className="search-controls"
      action={action}
      method="get"
    >
      <div className="search-query-row">
        <label className="search-query-label" htmlFor="catalogue-query">
          Search the catalogue
        </label>
        <input
          id="catalogue-query"
          name="q"
          type="search"
          defaultValue={query.query}
          placeholder="EnPani number, title, topic, or written content"
        />
        <button type="submit">Search</button>
      </div>

      <div className="search-filter-grid">
        <FilterSelect
          id="mainCategory"
          label="Main Category"
          options={facets.mainCategories}
          value={query.mainCategory}
        />
        <FilterSelect
          id="subcategory"
          label="Subcategory"
          options={facets.subcategories}
          value={query.subcategory}
        />
        <label className="search-filter-label" htmlFor="search-sort">
          <span>Sort</span>
          <select id="search-sort" name="sort" defaultValue={query.sort}>
            <option value="relevance">Source order / relevance</option>
            <option value="title-asc">Title A–Z</option>
          </select>
        </label>
      </div>
      <details className="advanced-search" open={advancedActive || undefined}>
        <summary>Advanced Search</summary>
        <div className="search-range-grid">
          <label className="search-filter-label" htmlFor="search-number-from">
            <span>From EnPani Number</span>
            <input
              id="search-number-from"
              type="number"
              inputMode="numeric"
              name="numberFrom"
              min="0"
              step="1"
              defaultValue={query.numberFrom}
            />
          </label>
          <label className="search-filter-label" htmlFor="search-number-to">
            <span>To EnPani Number</span>
            <input
              id="search-number-to"
              type="number"
              inputMode="numeric"
              name="numberTo"
              min="0"
              step="1"
              defaultValue={query.numberTo}
            />
          </label>
          <label className="search-filter-label" htmlFor="search-date-from">
            <span>Date From</span>
            <input
              id="search-date-from"
              type="date"
              name="dateFrom"
              defaultValue={query.dateFrom}
              disabled={!datesAvailable}
              aria-describedby={
                !datesAvailable ? "publication-date-notice" : undefined
              }
            />
          </label>
          <label className="search-filter-label" htmlFor="search-date-to">
            <span>Date To</span>
            <input
              id="search-date-to"
              type="date"
              name="dateTo"
              defaultValue={query.dateTo}
              disabled={!datesAvailable}
              aria-describedby={
                !datesAvailable ? "publication-date-notice" : undefined
              }
            />
          </label>
        </div>
        {!datesAvailable ? (
          <p id="publication-date-notice" className="search-help">
            Date filtering is unavailable: the catalogue has no reliable
            publication dates yet.
          </p>
        ) : null}
      </details>
      {errors.length ? (
        <div className="search-errors" role="alert">
          <p>Please check your filters:</p>
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <Link className="clear-filters" href={action as Route}>
        Clear Filters
      </Link>
    </form>
  );
}
