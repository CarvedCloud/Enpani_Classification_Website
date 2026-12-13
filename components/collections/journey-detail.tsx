import Link from "next/link";
import { JourneyPlayback } from "@/components/collections/journey-playback";
import { JourneyStatusMarker } from "@/components/collections/journey-status-marker";
import { toPlaybackAudio } from "@/lib/audio/source-utils";
import { AudioList } from "@/components/taxonomy/audio-list";
import { resolveCollectionParts } from "@/lib/collections/collection-service";
import {
  journeyBadge,
  journeyMessages,
} from "@/lib/collections/journey-status";
import type { Collection } from "@/lib/domain/collection";
import type { PublicAudio } from "@/lib/domain/audio";

const audioCount = (count: number) =>
  count
    ? count + (count === 1 ? " mapped EnPani" : " mapped EnPanis")
    : "Coming Soon";

export function JourneyDetail({
  collection,
  catalogue,
  preview = false,
}: {
  collection: Collection;
  catalogue: readonly PublicAudio[];
  preview?: boolean;
}) {
  const status = collection.status ?? (collection.isNew ? "new" : "regular");
  const badge = journeyBadge[status];
  const message = journeyMessages[status];
  const mapped = collection.parts.reduce(
    (total, part) => total + part.audioIds.length,
    0,
  );
  const parts = resolveCollectionParts(collection, catalogue);

  return (
    <main id="main-content" className="catalogue-page collection-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link
          href={preview ? "/private-preview#hidden-journeys" : "/collections"}
          prefetch={preview ? false : undefined}
        >
          {preview ? "Hidden Curated Journeys" : "Collections"}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{collection.name}</span>
      </nav>

      <header className="collection-header">
        <p className="eyebrow">Curated collection</p>
        <h1 className="catalogue-title">{collection.name}</h1>
        {collection.subtitle ? (
          <p className="collection-subtitle">{collection.subtitle}</p>
        ) : null}
        <JourneyStatusMarker label={badge} />
        {preview && (
          <p className="catalogue-intro">
            Unpublished journey · read-only preview
          </p>
        )}
        {message && <p className="catalogue-intro">{message}</p>}
        {collection.description ? (
          <p className="catalogue-intro">{collection.description}</p>
        ) : null}
        <p className="collection-part-count">{collection.parts.length} parts</p>
        {mapped > 0 && (
          <JourneyPlayback
            label={collection.name}
            preview={preview}
            entries={parts.flatMap(({ part, audios }) =>
              audios.map((audio) => ({
                audio: toPlaybackAudio(audio),
                partName: part.name,
              })),
            )}
          />
        )}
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
          {parts.map(({ part, audios }) => (
            <li key={part.id} value={part.sortOrder}>
              <a href={`#part-${part.id}`}>{part.name}</a>
              {" · "}
              {audioCount(audios.length)}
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
            {audios.length > 0 && (
              <p className="collection-part-count">
                {audioCount(audios.length)}
              </p>
            )}
            {audios.length > 0 && (
              <JourneyPlayback
                label={`${collection.name} · ${part.name}`}
                part
                preview={preview}
                entries={audios.map((audio) => ({
                  audio: toPlaybackAudio(audio),
                  partName: part.name,
                }))}
              />
            )}
            {!audios.length && (
              <p className="collection-part-count">Coming Soon</p>
            )}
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
                previewJourney={preview}
              />
            ) : (
              <p className="empty-state">
                Enpani discourses for this part are being curated. Stay tuned!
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
