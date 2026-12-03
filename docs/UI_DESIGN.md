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

## Collections implementation

`/collections` presents the approved live editorial journeys and their ordered parts. They remain visibly distinct from topic/category browsing; the layout does not collapse collections into taxonomy.

## About page

`/about` uses the same calm editorial reading system for the owner's complete November 22, 2026 text: a serif title, italic subtitle, six section headings, four bullet points, readable paragraphs, bold emphasis and an italic closing. The existing About item is active in desktop and mobile navigation. The shared footer displays the exact short disclaimer and clickable feedback email in readable, unobtrusive type on all pages.

## Phase 6 implementation

`/audio/[audioSlug]` keeps the same editorial visual language: a quiet record view led directly by its Enpani number and title, source-backed classification facts, and related records drawn only from the same source classification. Its title scale is intentionally a little smaller than catalogue-directory titles, and the video section uses the facts divider as its sole preceding rule. It does not use generic album art or a Spotify-like interface. The compact global player uses the warm paper, maroon, and gold system; it appears only after a visitor starts an approved direct source. On small screens, its progress and options can be expanded without covering the entire library.

## Phase 8 implementation

Not-found and source-unavailable states use the same calm editorial system, with clear recovery paths rather than technical details or a generic application error. Metadata and crawl files are intentionally content-neutral: they introduce no icons, artwork, social imagery, canonical domain, or factual Enpani claims that have not been supplied.

## Homepage refresh

The supplied flute-Krishna image is now a local homepage wallpaper, arranged to retain an uncluttered light reading area for the hero copy. The supplied squirrel is the Enpani brand mark in the header. The lock-up centers `AUDIO LIBRARY` and `Listen • Learn • Reflect • Live Dharma` beneath `ENPANI`.

The homepage hero now leads with the deliberately fixed three-line treatment `Discover the` / `Timeless Wisdom` / `of Sanatana dharma`, the approved `4000+ audios…` scope statement, and a direct `Explore the Library` route to the source-backed category directory. Its display type was reduced for a calmer reading scale. Search remains available from the header and dedicated search page, keeping the hero focused on discovery.

On phones, the hero deliberately switches from a cropped wallpaper to a two-part composition: readable ivory copy first, then the complete Krishna image in a dedicated landscape artwork panel. The `Explore the Library` control sits at that banner's upper-left corner, preserving the figure rather than cutting it off in a vertical crop. The header tagline has also been slightly enlarged while remaining below the `ENPANI` wordmark in hierarchy. On larger screens, the wallpaper is sized to its full height and anchored right so the Krishna image is not vertically cropped.

The live featured-audio strip follows the hero. It uses the three supplied Group Headings records, presents their Enpani numbers, and offers an internal `View Enpani` route. The supplied YouTube video is embedded in that record’s detail view rather than opening from the card.

`New Arrivals` retains its catalogue layout and now displays the highest 20 valid distinct EnPani numbers numerically descending, independent of row position. YouTube detail pages offer Play video through the same persistent controller as audio, preventing competing players. Pause/play, Stop and Close remain available; Stop clears the queue as required by the journey enhancement.

## Curated Journeys enhancement

Collection cards and pages show the main title, a smaller italic subtitle and a separate worksheet-controlled NEW badge without serials or literal marker text. The conditional homepage New Journeys to Explore section reuses the same cards in worksheet order. Individual pages retain all detailed parts and add a compact, numbered Journey Overview and back links. Part headings show the sequence label once. Journey/part play buttons show available/missing media counts; disabled controls explain absence through those counts. Per-record media availability, standalone Play EnPani and current-part highlighting supplement the existing Listen/reading links. The shared Now Playing bar shows queue/part context and an embedded video when selected, within the existing maroon/cream/gold design. Its measured height reserves document space and bounded overflow keeps controls reachable on phones.

On desktop, the Categories navigation item is an ordered two-column discovery menu rather than a direct route: selecting it reveals Main Categories, and hovering or focusing a Main Category reveals its supplied Subcategories. A pointer bridge keeps the menu open while moving from the trigger to the scrollable menu; a `View all categories` link remains available inside the menu.

## Search and reading improvements (November 2026)

Search retains its existing field, source-backed category/subcategory selects, sort and results. An expandable Advanced Search disclosure provides inclusive EnPani number ranges; active range filters keep it open. Date controls and the unavailable-date notice were removed on November 22, 2026. The remaining range controls occupy two columns on larger screens and one on phones. Clear Filters resets the complete query. Result metadata identifies matching fields.

Read & Reflect uses the same ivory, maroon and gold visual language. Two-column article cards become one column on phones, showing the record number, supplied titles, exact classifications, original text previews and available written formats. Preview clipping is visual only. Dedicated reading pages use a narrow comfortable text measure, generous line spacing, source-preserved paragraphs and Tamil content, anchor links to available sections and a prominent return-to-listening action. Audio playback pages show reading links rather than full descriptions.

Header navigation includes Read & Reflect. The desktop two-column category menu keeps mouse hover/wheel support and adds labelled subcategory expansion buttons for touch. Compact navigation is used up to 1100px to make space for all links; it includes a tap-driven category browser. Menus use viewport-bounded native scroll areas, scroll containment and at least 44px expansion targets. No swipe event is cancelled. Native search selects remain platform controls on tablets.
