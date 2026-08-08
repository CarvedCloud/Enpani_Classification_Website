export default function HomePage() {
  return (
    <main id="main-content" className="home-shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">A digital spiritual library</p>
          <h1 id="hero-title" className="hero-title">
            Divine audios to inspire your
            <em>life journey</em>
          </h1>
          <p className="hero-description">
            Explore discourses, stories, stotrams, bhajans and timeless wisdom
            from the rich tradition of Sanatana Dharma.
          </p>
          <form
            className="search-panel"
            action="/search"
            method="get"
            aria-label="Search the catalogue"
          >
            <input
              className="search-input"
              type="search"
              name="q"
              aria-label="Search the catalogue"
              placeholder="Search by topic, title, speaker, scripture…"
            />
            <button className="search-submit" type="submit">
              Search
            </button>
          </form>
          <p className="search-note">
            Search titles, translated titles, classifications, questions, tags,
            and approved enrichment.
          </p>
        </div>

        <figure className="hero-artwork" aria-labelledby="artwork-caption">
          <div className="artwork-frame" aria-hidden="true">
            <span className="artwork-placeholder">✦</span>
          </div>
          <figcaption id="artwork-caption" className="artwork-label">
            Approved devotional artwork placeholder
          </figcaption>
        </figure>
      </section>

      <section className="discovery-section" aria-labelledby="discovery-title">
        <div className="section-intro">
          <div>
            <h2 id="discovery-title" className="section-heading">
              A library made for reflection
            </h2>
            <p className="section-copy">
              The visual home is ready. Catalogue-backed categories,
              collections, and listening selections arrive only as their source
              data is connected.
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
              Primary category and subcategory browsing will be driven directly
              by the supplied classification data.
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
              Future entries may offer direct playback, YouTube viewing, or
              both—only when approved source data is supplied.
            </p>
          </article>
        </div>
      </section>

      <aside className="readiness-note" aria-label="Catalogue status">
        <div className="readiness-note-inner">
          No audio, YouTube, speaker, artwork, category shortcut, or collection
          data has been invented for this visual shell.
        </div>
      </aside>
    </main>
  );
}
import Link from "next/link";
