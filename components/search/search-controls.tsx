"use client";

import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";
import {
  searchSubcategories,
  type SearchFacetOptions,
  type ResolvedSearchQuery,
} from "@/lib/search/catalogue-search";

type SearchControlsProps = {
  facets: SearchFacetOptions;
  query: ResolvedSearchQuery;
  action?: "/search" | "/read-reflect";
  errors?: string[];
};

function FilterSelect({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: keyof Pick<ResolvedSearchQuery, "mainCategory" | "subcategory">;
  label: string;
  options: string[];
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="search-filter-label" htmlFor={`search-${id}`}>
      <span>{label}</span>
      <select
        id={`search-${id}`}
        name={id}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
      >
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

export function SearchControls(props: SearchControlsProps) {
  return (
    <SearchForm
      key={`${props.action}:${JSON.stringify(props.query)}`}
      {...props}
    />
  );
}

function SearchForm({
  facets,
  query,
  action = "/search",
  errors = [],
}: SearchControlsProps) {
  const [category, setCategory] = useState(query.mainCategory ?? "");
  const [subcategory, setSubcategory] = useState(query.subcategory ?? "");
  const subcategoriesFor = (value: string) =>
    searchSubcategories(facets, value);
  const advancedActive = Boolean(query.numberFrom || query.numberTo);
  const fields = (
    <>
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
          value={category}
          onChange={(value) => {
            setCategory(value);
            if (!subcategoriesFor(value).includes(subcategory))
              setSubcategory("");
          }}
        />
        <FilterSelect
          id="subcategory"
          label="Subcategory"
          options={subcategoriesFor(category)}
          value={subcategory}
          onChange={setSubcategory}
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
        </div>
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
    </>
  );
  return (
    <form className="search-controls" action={action} method="get">
      {fields}
    </form>
  );
}
