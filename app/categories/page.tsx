import type { Metadata } from "next";

import { CategoryCard } from "@/components/taxonomy/category-card";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { buildPrimaryTaxonomy } from "@/lib/taxonomy/primary-taxonomy";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse Enpani audios through the current Main Category and Subcategory taxonomy.",
};

export default async function CategoriesPage() {
  const library = await liveLibraryRepository.get();
  const categories = buildPrimaryTaxonomy(
    library.audios,
    library.taxonomyOrdering,
  );

  return (
    <main id="main-content" className="catalogue-page">
      <header className="catalogue-hero">
        <p className="eyebrow">Browse the library</p>
        <h1 className="catalogue-title">Categories</h1>
        <p className="catalogue-intro">
          Explore the current Enpani classification through Main Category and
          Subcategory. Source values are shown exactly as supplied.
        </p>
      </header>

      <section
        className="category-directory"
        aria-labelledby="category-directory-heading"
      >
        <div className="directory-heading-row">
          <h2 id="category-directory-heading" className="section-heading">
            Main Categories
          </h2>
          <p className="directory-count">{categories.length} source values</p>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </section>
    </main>
  );
}
