import Link from "next/link";

export default function HomePage() {
  return (
    <main id="main-content" className="home-shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            Discover the
            <span>Timeless Wisdom</span>
            <span>of Sanatana Dharma</span>
          </h1>
          <p className="hero-description">
            4000+ audios on Bhakti, Azhwars, Acharyas, Scriptures, Festivals and
            more.
          </p>
          <Link className="hero-library-link" href="/categories">
            Explore the Library <span aria-hidden="true">›</span>
          </Link>
        </div>
      </section>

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
              Primary category and subcategory browsing is driven directly by
              the supplied classification data.
            </p>
          </Link>
          <Link
            className="discovery-card discovery-card-link"
            href="/collections"
          >
            <p className="card-kicker">Explore with intention</p>
            <h3 className="card-title">Collections</h3>
            <p className="card-copy">
              Curated journeys and their ordered parts will remain distinct from
              the catalogue taxonomy.
            </p>
          </Link>
          <article className="discovery-card">
            <p className="card-kicker">Listen with ease</p>
            <h3 className="card-title">Sources</h3>
            <p className="card-copy">
              Approved entries may offer direct playback, YouTube viewing, or
              both. The current shared YouTube link is a temporary placeholder.
            </p>
          </article>
        </div>
      </section>

      <aside className="readiness-note" aria-label="Catalogue status">
        <div className="readiness-note-inner">
          The current local catalogue uses a clearly labelled temporary YouTube
          placeholder. No speakers, artwork, category shortcuts, or collection
          data has been invented.
        </div>
      </aside>
    </main>
  );
}
