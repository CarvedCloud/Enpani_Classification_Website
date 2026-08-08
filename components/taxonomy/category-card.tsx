import Link from "next/link";

import type { TaxonomyCategory } from "@/lib/taxonomy/primary-taxonomy";

export function CategoryCard({ category }: { category: TaxonomyCategory }) {
  return (
    <Link className="category-card" href={`/categories/${category.slug}`}>
      <span className="category-card-mark" aria-hidden="true">
        ✦
      </span>
      <span className="category-card-title">{category.name}</span>
      <span className="category-card-meta">
        {category.audioCount} classified audios ·{" "}
        {category.subcategories.length} subcategories
      </span>
    </Link>
  );
}
