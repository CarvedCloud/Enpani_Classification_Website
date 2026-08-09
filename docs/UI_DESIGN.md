# UI design direction

The supplied reference image is the design direction for Phase 2 onward: warm ivory surfaces, deep maroon hierarchy, antique gold accents, elegant serif display typography, readable sans-serif body text, generous whitespace, restrained rounded cards, and soft shadows.

The experience must read as a devotional editorial library, not a dashboard or Spotify-style product. The reference itself is not a licence for its imagery; production devotional imagery must be supplied or approved separately.

## Phase 2 implementation

The visual shell now provides:

- a responsive Enpani wordmark and desktop/mobile navigation;
- warm ivory, maroon, and antique-gold design tokens;
- serif display hierarchy and clean system sans-serif body text;
- a broad editorial hero with a clearly labelled, CSS-only approved-artwork placeholder;
- a quiet discovery section that explains future taxonomy, collection, and source capabilities without inventing content;
- a maroon mission footer;
- a skip link, semantic regions, keyboard focus styles, and reduced-motion support.

Search and unbuilt routes are visibly disabled rather than presented as working functionality. The header and footer are shared layout components so future routes inherit the same visual language.

## Phase 3 implementation

`/categories` is a responsive Main Category directory. `/categories/[categorySlug]` provides source-backed breadcrumbs, exact-value subcategory filters, a paginated list of titles, and explicit source-enrichment status rather than invented playback controls. The category visual treatment shares the warm card, serif-heading, and restrained-gold language of the home shell.

## Phase 4 implementation

`/search` uses the same visual language for an accessible search field, source-backed select filters, result counts, empty states, and paginated title results. It does not imitate a music-player interface or reveal private editorial fields.

## Phase 5 implementation

`/collections` presents collections as editorial journeys, with a calm empty state until approved collection data is supplied. Future collection cards and detail pages distinguish ordered parts from topic/category browsing; they do not visually or structurally collapse collections into taxonomy.

## Phase 6 implementation

`/audio/[audioSlug]` keeps the same editorial visual language: a quiet record view, source-backed classification facts, a CSS-only Enpani library marker, and related records drawn only from the same source classification. It does not substitute generic album art or a Spotify-like interface. The compact global player uses the warm paper, maroon, and gold system; it appears only after a visitor starts an approved direct source. On small screens, its progress and options can be expanded without covering the entire library.

## Phase 8 implementation

Not-found and source-unavailable states use the same calm editorial system, with clear recovery paths rather than technical details or a generic application error. Metadata and crawl files are intentionally content-neutral: they introduce no icons, artwork, social imagery, canonical domain, or factual Enpani claims that have not been supplied.

## Homepage refresh

The supplied flute-Krishna image is now a local homepage wallpaper, arranged to retain an uncluttered light reading area for the hero copy. The supplied squirrel is the Enpani brand mark in the header. The lock-up centers `AUDIO LIBRARY` and `Listen • Learn • Reflect • Live Dharma` beneath `ENPANI`.

The homepage hero now leads with `Discover the Timeless Wisdom of Sanatana Dharma`, the approved `4000+ audios…` scope statement, and a direct `Explore the Library` route to the source-backed category directory. Search remains available from the header and dedicated search page, keeping the hero focused on discovery. Older source-pending status copy was updated to accurately disclose the current temporary shared YouTube placeholder.
