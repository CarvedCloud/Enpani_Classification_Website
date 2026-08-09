import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AudioSourceActions } from "@/components/audio/audio-source-actions";
import { YouTubeEmbeds } from "@/components/audio/youtube-embeds";
import { catalogueRepository } from "@/lib/data/catalogue-repository";
import type { PublicAudio } from "@/lib/domain/audio";
import { formatDuration } from "@/lib/audio/source-utils";
import { taxonomyValueSlug } from "@/lib/taxonomy/primary-taxonomy";

type AudioPageProps = {
  params: Promise<{ audioSlug: string }>;
};

function categoryHref(audio: PublicAudio): Route | undefined {
  if (!audio.mainCategory) return undefined;

  const categorySlug = taxonomyValueSlug(audio.mainCategory, "category");
  const query = audio.subcategory
    ? `?subcategory=${encodeURIComponent(
        taxonomyValueSlug(audio.subcategory, "subcategory"),
      )}`
    : "";

  return `/categories/${categorySlug}${query}` as Route;
}

function getRelatedAudios(
  catalogue: readonly PublicAudio[],
  audio: PublicAudio,
): PublicAudio[] {
  return catalogue
    .filter((candidate) => candidate.id !== audio.id)
    .filter((candidate) => {
      if (audio.subcategory) {
        return candidate.subcategory === audio.subcategory;
      }

      return (
        Boolean(audio.mainCategory) &&
        candidate.mainCategory === audio.mainCategory
      );
    })
    .slice(0, 4);
}

export async function generateMetadata({
  params,
}: AudioPageProps): Promise<Metadata> {
  const { audioSlug } = await params;
  const audio = await catalogueRepository.getBySlug(audioSlug);

  return audio
    ? {
        title: audio.title,
        description:
          audio.translatedTitle ??
          `Listen to ${audio.title} in the Enpani Audio Library.`,
      }
    : {};
}

export default async function AudioPage({ params }: AudioPageProps) {
  const { audioSlug } = await params;
  const [audio, catalogue] = await Promise.all([
    catalogueRepository.getBySlug(audioSlug),
    catalogueRepository.getAll(),
  ]);

  if (!audio) notFound();

  const categoryLink = categoryHref(audio);
  const relatedAudios = getRelatedAudios(catalogue, audio);

  return (
    <main id="main-content" className="audio-detail-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        {categoryLink ? (
          <Link href={categoryLink}>Categories</Link>
        ) : (
          <Link href="/search">Search</Link>
        )}
        <span aria-hidden="true">/</span>
        <span aria-current="page">Audio</span>
      </nav>

      <article className="audio-detail-hero">
        <div className="audio-detail-artwork" aria-hidden="true">
          <span>EN</span>
        </div>
        <div className="audio-detail-copy">
          <p className="eyebrow">
            {audio.audioNumber
              ? `Enpani #${audio.audioNumber}`
              : "Enpani audio"}
          </p>
          <h1 className="catalogue-title">{audio.title}</h1>
          {audio.translatedTitle && audio.translatedTitle !== audio.title ? (
            <p className="audio-detail-translation">{audio.translatedTitle}</p>
          ) : null}

          <dl className="audio-detail-facts">
            {audio.mainCategory ? (
              <div>
                <dt>Main Category</dt>
                <dd>
                  {categoryLink ? (
                    <Link href={categoryLink}>{audio.mainCategory}</Link>
                  ) : (
                    audio.mainCategory
                  )}
                </dd>
              </div>
            ) : null}
            {audio.subcategory ? (
              <div>
                <dt>Subcategory</dt>
                <dd>{audio.subcategory}</dd>
              </div>
            ) : null}
            {audio.language ? (
              <div>
                <dt>Language</dt>
                <dd>{audio.language}</dd>
              </div>
            ) : null}
            {audio.speaker ? (
              <div>
                <dt>Speaker</dt>
                <dd>{audio.speaker}</dd>
              </div>
            ) : null}
            {audio.durationSeconds ? (
              <div>
                <dt>Duration</dt>
                <dd>{formatDuration(audio.durationSeconds)}</dd>
              </div>
            ) : null}
          </dl>

          {audio.sources.length ? (
            <AudioSourceActions audio={audio} />
          ) : (
            <p className="audio-source-pending">
              A listening source will be added when approved.
            </p>
          )}
        </div>
      </article>

      <YouTubeEmbeds audio={audio} />

      {audio.description ? (
        <section className="audio-detail-section" aria-labelledby="about-audio">
          <p className="audio-list-kicker">About</p>
          <h2 id="about-audio" className="section-heading">
            About this audio
          </h2>
          <p className="audio-detail-description">{audio.description}</p>
        </section>
      ) : null}

      {relatedAudios.length ? (
        <section
          className="audio-detail-section"
          aria-labelledby="related-audios"
        >
          <p className="audio-list-kicker">Continue exploring</p>
          <h2 id="related-audios" className="section-heading">
            More from this classification
          </h2>
          <ul className="related-audio-list">
            {relatedAudios.map((relatedAudio) => (
              <li key={relatedAudio.id}>
                <Link href={`/audio/${relatedAudio.slug}` as Route}>
                  <span>
                    {relatedAudio.audioNumber
                      ? `Enpani #${relatedAudio.audioNumber} · `
                      : ""}
                    {relatedAudio.title}
                  </span>
                  {relatedAudio.translatedTitle &&
                  relatedAudio.translatedTitle !== relatedAudio.title ? (
                    <small>{relatedAudio.translatedTitle}</small>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
