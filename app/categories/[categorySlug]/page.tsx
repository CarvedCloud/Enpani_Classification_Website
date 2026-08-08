import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AudioList } from "@/components/taxonomy/audio-list";
import { catalogueRepository } from "@/lib/data/catalogue-repository";
import {
  buildPrimaryTaxonomy,
  findCategoryBySlug,
  findSubcategoryBySlug,
  getCategoryAudios,
  paginateAudios,
} from "@/lib/taxonomy/primary-taxonomy";

type CategoryPageProps = {
  params: Promise<{ categorySlug: string }>;
  searchParams: Promise<{ subcategory?: string; page?: string }>;
};

function categoryHref(
  categorySlug: string,
  subcategory?: string,
  page?: number,
): Route {
  const query = new URLSearchParams();

  if (subcategory) {
    query.set("subcategory", subcategory);
  }

  if (page && page > 1) {
    query.set("page", String(page));
  }

  const suffix = query.size ? `?${query.toString()}` : "";
  return `/categories/${categorySlug}${suffix}` as Route;
}

export async function generateStaticParams() {
  const catalogue = await catalogueRepository.getAll();
  return buildPrimaryTaxonomy(catalogue).map((category) => ({
    categorySlug: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const catalogue = await catalogueRepository.getAll();
  const category = findCategoryBySlug(
    buildPrimaryTaxonomy(catalogue),
    categorySlug,
  );

  return category
    ? {
        title: category.name,
        description: `Browse ${category.audioCount} classified Enpani audios in ${category.name}.`,
      }
    : {};
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ categorySlug }, query] = await Promise.all([params, searchParams]);
  const catalogue = await catalogueRepository.getAll();
  const category = findCategoryBySlug(
    buildPrimaryTaxonomy(catalogue),
    categorySlug,
  );

  if (!category) {
    notFound();
  }

  const selectedSubcategory = findSubcategoryBySlug(
    category,
    query.subcategory,
  );
  const audios = getCategoryAudios(catalogue, category, selectedSubcategory);
  const pagination = paginateAudios(audios, query.page);
  const activeLabel = selectedSubcategory
    ? `${category.name} · ${selectedSubcategory.name}`
    : category.name;

  return (
    <main id="main-content" className="catalogue-page category-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/categories">Categories</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{category.name}</span>
      </nav>

      <header className="category-header">
        <p className="eyebrow">Main Category</p>
        <h1 className="catalogue-title">{category.name}</h1>
        <p className="catalogue-intro">
          {category.audioCount} classified audios in the current source
          snapshot, arranged across {category.subcategories.length} named
          subcategories.
        </p>
      </header>

      <section
        className="subcategory-section"
        aria-labelledby="subcategory-heading"
      >
        <h2 id="subcategory-heading" className="filter-heading">
          Subcategories
        </h2>
        <div className="subcategory-chips">
          <Link
            className={
              !selectedSubcategory
                ? "subcategory-chip is-selected"
                : "subcategory-chip"
            }
            href={categoryHref(category.slug)}
          >
            All <span>{category.audioCount}</span>
          </Link>
          {category.subcategories.map((subcategory) => (
            <Link
              key={subcategory.slug}
              className={
                selectedSubcategory?.slug === subcategory.slug
                  ? "subcategory-chip is-selected"
                  : "subcategory-chip"
              }
              href={categoryHref(category.slug, subcategory.slug)}
            >
              {subcategory.name} <span>{subcategory.audioCount}</span>
            </Link>
          ))}
        </div>
      </section>

      <section
        className="category-audio-section"
        aria-labelledby="audio-list-heading"
      >
        <div className="directory-heading-row">
          <div>
            <p className="audio-list-kicker">Current selection</p>
            <h2 id="audio-list-heading" className="section-heading">
              {activeLabel}
            </h2>
          </div>
          <p className="directory-count">{pagination.totalItems} audios</p>
        </div>

        {pagination.items.length ? (
          <AudioList
            audios={pagination.items}
            firstItemNumber={(pagination.page - 1) * 16 + 1}
          />
        ) : (
          <p className="empty-state">
            No audios have been assigned to this source subcategory.
          </p>
        )}

        {pagination.totalPages > 1 ? (
          <nav className="pagination" aria-label="Audio list pages">
            {pagination.page > 1 ? (
              <Link
                href={categoryHref(
                  category.slug,
                  selectedSubcategory?.slug,
                  pagination.page - 1,
                )}
              >
                Previous
              </Link>
            ) : (
              <span>Previous</span>
            )}
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            {pagination.page < pagination.totalPages ? (
              <Link
                href={categoryHref(
                  category.slug,
                  selectedSubcategory?.slug,
                  pagination.page + 1,
                )}
              >
                Next
              </Link>
            ) : (
              <span>Next</span>
            )}
          </nav>
        ) : null}
      </section>
    </main>
  );
}
