import Image from "next/image";
import Link from "next/link";

import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { NewJourneys } from "@/components/collections/new-journeys";
import { FeaturedVideos } from "@/components/videos/video-gallery";
import { FeaturedMedia } from "@/components/videos/media-directory";
import { DiscoursesInvitation } from "@/components/layout/discourses-invitation";

export default async function HomePage() {
  const {
    featuredAudios,
    collections,
    videos = [],
    media,
  } = await liveLibraryRepository.get();

  return (
    <main id="main-content" className="home-shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            <span>Discover the</span>
            <span>Timeless Wisdom</span>
            <span>of Sanatana dharma</span>
          </h1>
          <p className="hero-description">
            4000+ audios on Bhakti, Azhwars, Acharyas, Scriptures, Festivals and
            more.
          </p>
          <Link
            className="hero-library-link desktop-hero-library-link"
            href="/categories"
          >
            Explore the Library <span aria-hidden="true">›</span>
          </Link>
        </div>
        <div className="hero-mobile-artwork">
          <Image
            src="/images/flute-krishna-hero.png"
            alt=""
            fill
            priority
            sizes="(max-width: 640px) 100vw, 1px"
          />
          <Link className="hero-mobile-library-link" href="/categories">
            Explore the Library <span aria-hidden="true">›</span>
          </Link>
        </div>
      </section>

      {media?.modern ? (
        <FeaturedMedia groups={media.groups} home />
      ) : (
        <FeaturedVideos videos={videos} home />
      )}

      {featuredAudios.length ? (
        <section
          className="featured-section"
          aria-labelledby="featured-audios-heading"
        >
          <div className="section-intro featured-intro">
            <div>
              <p className="eyebrow">Featured listening</p>
              <h2 id="featured-audios-heading" className="section-heading">
                Begin with these reflections
              </h2>
            </div>
            <p className="section-copy">
              Selected in the live Enpani editorial sheet.
            </p>
          </div>
          <div className="featured-audio-grid">
            {featuredAudios.map(({ id, audio }) => (
              <article key={id} className="featured-audio-card">
                <p className="audio-number">
                  {audio.audioNumber
                    ? `Enpani #${audio.audioNumber}`
                    : "Featured Enpani"}
                </p>
                <h3>{audio.title}</h3>
                {audio.translatedTitle &&
                audio.translatedTitle !== audio.title ? (
                  <p className="featured-audio-translation">
                    {audio.translatedTitle}
                  </p>
                ) : null}
                <div className="featured-audio-actions">
                  <Link href={`/audio/${audio.slug}`}>View Enpani</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <NewJourneys collections={collections} />
      <section className="discovery-section" aria-labelledby="discovery-title">
        <div className="section-intro">
          <div>
            <h2 id="discovery-title" className="section-heading">
              A library made for reflection
            </h2>
            <p className="section-copy">
              Browse the source-backed taxonomy, then follow editorial journeys
              and approved listening sources as they are supplied.
            </p>
          </div>
          <p className="section-status">Classification catalogue connected</p>
        </div>

        <div className="discovery-grid">
          <Link
            className="discovery-card discovery-card-link"
            href="/categories"
          >
            <p className="card-kicker">Explore by subject</p>
            <h3 className="card-title">Categories</h3>
            <p className="card-copy">
              Main Category and Subcategory browsing follows the live editorial
              sheet, including its supplied display order.
            </p>
          </Link>
          <Link
            className="discovery-card discovery-card-link"
            href="/collections"
          >
            <p className="card-kicker">Explore with intention</p>
            <h3 className="card-title">Collections</h3>
            <p className="card-copy">
              Curated journeys and their ordered parts remain distinct from the
              catalogue taxonomy.
            </p>
          </Link>
          <article className="discovery-card">
            <p className="card-kicker">Listen with ease</p>
            <h3 className="card-title">Sources</h3>
            <p className="card-copy">
              Entries may offer direct playback, YouTube viewing, or both when a
              source is present in the live editorial data.
            </p>
          </article>
        </div>
      </section>
      <DiscoursesInvitation />
    </main>
  );
}
