import type {
  SearchFacetOptions,
  ResolvedSearchQuery,
} from "@/lib/search/catalogue-search";

type SearchControlsProps = {
  facets: SearchFacetOptions;
  query: ResolvedSearchQuery;
};

function FilterSelect({
  id,
  label,
  options,
  value,
}: {
  id: keyof Pick<
    ResolvedSearchQuery,
    "mainCategory" | "subcategory" | "mainGroup" | "subGroup"
  >;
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

export function SearchControls({ facets, query }: SearchControlsProps) {
  return (
    <form className="search-controls" action="/search" method="get">
      <div className="search-query-row">
        <label className="search-query-label" htmlFor="catalogue-query">
          Search the catalogue
        </label>
        <input
          id="catalogue-query"
          name="q"
          type="search"
          defaultValue={query.query}
          placeholder="Topic, title, scripture, or tag"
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
        <FilterSelect
          id="mainGroup"
          label="Main Group"
          options={facets.mainGroups}
          value={query.mainGroup}
        />
        <FilterSelect
          id="subGroup"
          label="Sub Group"
          options={facets.subGroups}
          value={query.subGroup}
        />
        <label className="search-filter-label" htmlFor="search-sort">
          <span>Sort</span>
          <select id="search-sort" name="sort" defaultValue={query.sort}>
            <option value="relevance">Source order / relevance</option>
            <option value="title-asc">Title A–Z</option>
          </select>
        </label>
      </div>
    </form>
  );
}
