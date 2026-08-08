import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AudioList } from "@/components/taxonomy/audio-list";
import { resolveCollectionParts } from "@/lib/collections/collection-service";
import { localCollectionRepository } from "@/lib/data/local/local-collection-repository";
import { catalogueRepository } from "@/lib/data/catalogue-repository";

type CollectionPageProps = {
  params: Promise<{ collectionSlug: string }>;
};

export async function generateStaticParams() {
  const collections = await localCollectionRepository.getAll();
  return collections.map((collection) => ({ collectionSlug: collection.slug }));
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { collectionSlug } = await params;
  const collection = await localCollectionRepository.getBySlug(collectionSlug);

  return collection
    ? {
        title: collection.name,
        description:
          collection.description ??
          `Explore the ${collection.name} collection.`,
      }
    : {};
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { collectionSlug } = await params;
  const collection = await localCollectionRepository.getBySlug(collectionSlug);

  if (!collection) notFound();

  const catalogue = await catalogueRepository.getAll();
  const parts = resolveCollectionParts(collection, catalogue);

  return (
    <main id="main-content" className="catalogue-page collection-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/collections">Collections</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{collection.name}</span>
      </nav>

      <header className="collection-header">
        <p className="eyebrow">Curated collection</p>
        <h1 className="catalogue-title">{collection.name}</h1>
        {collection.description ? (
          <p className="catalogue-intro">{collection.description}</p>
        ) : null}
        <p className="collection-part-count">{collection.parts.length} parts</p>
      </header>

      <div className="collection-parts">
        {parts.map(({ part, audios, missingAudioIds }) => (
          <section
            key={part.id}
            className="collection-part"
            aria-labelledby={`part-${part.id}`}
          >
            <p className="audio-list-kicker">Part {part.sortOrder}</p>
            <h2 id={`part-${part.id}`} className="section-heading">
              {part.name}
            </h2>
            {part.description ? (
              <p className="collection-part-description">{part.description}</p>
            ) : null}
            {audios.length ? (
              <AudioList audios={audios} firstItemNumber={1} showTaxonomy />
            ) : (
              <p className="empty-state">
                No approved audios have been mapped to this part yet.
              </p>
            )}
            {missingAudioIds.length ? (
              <p className="collection-reference-notice">
                Some approved collection references are awaiting catalogue
                resolution.
              </p>
            ) : null}
          </section>
        ))}
      </div>
    </main>
  );
}
