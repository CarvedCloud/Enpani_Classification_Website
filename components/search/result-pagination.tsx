import type { Route } from "next";
import Link from "next/link";
import {
  searchPageHref,
  type ResolvedSearchQuery,
} from "@/lib/search/catalogue-search";

export function ResultPagination({
  query,
  page,
  totalPages,
  base = "/search",
}: {
  query: ResolvedSearchQuery;
  page: number;
  totalPages: number;
  base?: string;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Search result pages">
      {page > 1 ? (
        <Link href={searchPageHref(query, page - 1, base) as Route}>
          Previous
        </Link>
      ) : (
        <span>Previous</span>
      )}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={searchPageHref(query, page + 1, base) as Route}>Next</Link>
      ) : (
        <span>Next</span>
      )}
    </nav>
  );
}
