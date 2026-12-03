import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { findCollectionBySlug } from "@/lib/collections/collection-names";
import { JourneyPlayback } from "@/components/collections/journey-playback";
import { toPlaybackAudio } from "@/lib/audio/source-utils";

import { AudioList } from "@/components/taxonomy/audio-list";
import { resolveCollectionParts } from "@/lib/collections/collection-service";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";

type CollectionPageProps = {
  params: Promise<{ collectionSlug: string }>;
};

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { collectionSlug } = await params;
  const { collections } = await liveLibraryRepository.get();
  const collection = findCollectionBySlug(collections, collectionSlug);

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
  const library = await liveLibraryRepository.get();
  const collection = findCollectionBySlug(library.collections, collectionSlug);

  if (!collection) notFound();
  if (collection.slug !== collectionSlug)
    permanentRedirect(`/collections/${collection.slug}`);

  const parts = resolveCollectionParts(collection, library.audios);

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
        {collection.subtitle ? (
          <p className="collection-subtitle">{collection.subtitle}</p>
        ) : null}
        {collection.isNew ? (
          <span className="journey-new-badge">NEW</span>
        ) : null}
        {collection.description ? (
          <p className="catalogue-intro">{collection.description}</p>
        ) : null}
        <p className="collection-part-count">{collection.parts.length} parts</p>
        <JourneyPlayback
          label={collection.name}
          entries={parts.flatMap(({ part, audios }) =>
            audios.map((audio) => ({
              audio: toPlaybackAudio(audio),
              partName: part.name,
            })),
          )}
        />
      </header>

      <nav
        id="journey-overview"
        className="journey-overview"
        aria-labelledby="journey-overview-heading"
      >
        <h2 id="journey-overview-heading" className="section-heading">
          Journey Overview
        </h2>
        <p>Select a part to explore its audios.</p>
        <ol>
          {parts.map(({ part }) => (
            <li key={part.id} value={part.sortOrder}>
              <a href={`#part-${part.id}`}>{part.name}</a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="collection-parts">
        {parts.map(({ part, audios, missingAudioIds }) => (
          <section
            key={part.id}
            className="collection-part"
            id={`part-${part.id}`}
            aria-labelledby={`part-title-${part.id}`}
          >
            <p className="audio-list-kicker">Part {part.sortOrder}</p>
            <h2 id={`part-title-${part.id}`} className="section-heading">
              {part.name}
            </h2>
            <JourneyPlayback
              label={`${collection.name} · ${part.name}`}
              part
              entries={audios.map((audio) => ({
                audio: toPlaybackAudio(audio),
                partName: part.name,
              }))}
            />
            {part.description ? (
              <p className="collection-part-description">{part.description}</p>
            ) : null}
            {audios.length ? (
              <AudioList
                audios={audios}
                firstItemNumber={1}
                showTaxonomy
                showReadingLinks
                journeyPartName={part.name}
              />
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
            <a className="journey-back-link" href="#journey-overview">
              Back to Journey Overview
            </a>
          </section>
        ))}
      </div>
    </main>
  );
}
