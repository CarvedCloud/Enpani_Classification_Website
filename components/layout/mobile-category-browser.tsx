import type { Route } from "next";
import Link from "next/link";
import type { TaxonomyCategory } from "@/lib/taxonomy/primary-taxonomy";

/** Native disclosures retain touch scrolling and keyboard semantics. */
export function MobileCategoryBrowser({
  categories,
  onNavigate,
}: {
  categories: TaxonomyCategory[];
  onNavigate: () => void;
}) {
  return (
    <details className="mobile-category-browser">
      <summary>Browse categories</summary>
      <div className="mobile-category-list">
        {categories.map((category) => (
          <details key={category.slug} className="mobile-category-item">
            <summary>{category.name}</summary>
            <Link
              href={`/categories/${category.slug}` as Route}
              onClick={onNavigate}
            >
              All {category.name}
            </Link>
            {category.subcategories.map((subcategory) => (
              <Link
                key={subcategory.slug}
                href={
                  `/categories/${category.slug}?subcategory=${encodeURIComponent(subcategory.slug)}` as Route
                }
                onClick={onNavigate}
              >
                {subcategory.name}
              </Link>
            ))}
          </details>
        ))}
      </div>
    </details>
  );
}
