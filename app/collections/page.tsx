import type { Metadata } from "next";

import { CollectionCard } from "@/components/collections/collection-card";
import { localCollectionRepository } from "@/lib/data/local/local-collection-repository";

export const metadata: Metadata = {
  title: "Collections",
  description: "Explore Enpani's curated spiritual listening journeys.",
};

export default async function CollectionsPage() {
  const collections = await localCollectionRepository.getAll();

  return (
    <main id="main-content" className="catalogue-page collections-page">
      <header className="catalogue-hero">
        <p className="eyebrow">Explore with intention</p>
        <h1 className="catalogue-title">Collections</h1>
        <p className="catalogue-intro">
          Collections are editorial journeys through connected ideas. They
          remain separate from the catalogue’s Main Category and Subcategory
          taxonomy.
        </p>
      </header>

      {collections.length ? (
        <section
          className="collection-directory"
          aria-labelledby="collection-directory-heading"
        >
          <div className="directory-heading-row">
            <h2 id="collection-directory-heading" className="section-heading">
              Curated journeys
            </h2>
            <p className="directory-count">{collections.length} collections</p>
          </div>
          <div className="collection-grid">
            {collections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        </section>
      ) : (
        <section
          className="collection-empty-state"
          aria-labelledby="collection-empty-heading"
        >
          <span className="collection-empty-mark" aria-hidden="true">
            ✦
          </span>
          <h2 id="collection-empty-heading" className="section-heading">
            Curated journeys are being prepared
          </h2>
          <p>
            Approved collection mappings, parts, and ordering will appear here
            when they are supplied by the editorial team.
          </p>
        </section>
      )}
    </main>
  );
}
