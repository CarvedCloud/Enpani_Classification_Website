# Architecture

## Layers

The application uses Next.js App Router, TypeScript, Tailwind CSS, Zod, Vitest, React Testing Library, Playwright, and Vercel.

```text
Routes and components
        ↓
Domain services (taxonomy, search, collections, player)
        ↓
Live library repository
        ├── public Google Sheets `Main Table`
        └── public Google Sheets `Group Headings`
        ↓
Header-based mapper and Zod validation
```

Server Components are the default. The player and header menus are client components; search uses server-rendered GET forms and native selects/disclosures. Public Google Sheets reads live in server-only modules and are never imported by client components.

Phase 2 adds the shared `SiteHeader` and `SiteFooter` layout components. `SiteHeader` is a narrowly scoped client component because its mobile menu has local interactive state; the homepage remains a Server Component.

`/about` is a server-rendered public route. Its approved EnPani introduction is route-owned editorial copy, not data derived from the Google Sheet, and the shared header exposes it in both desktop and mobile navigation.

The root client-side `AudioPlayerProvider` owns a single shared `PlaybackSession`, a native HTML audio transport and a controlled YouTube transport. It persists across navigation. Audio detail pages remain Server Components; supplied audio/video actions activate the shared controller, while video uses a privacy-enhanced embed rather than the native audio element. Queues contain only playback metadata, not long reading text.

## Data flow

1. A repository retrieves rows.
2. `mapMainTableRow` maps them by header names in one place.
3. Zod validates an `ImportedAudio` record.
4. `toPublicAudio` removes source-row and editorial fields before a browser payload is created.

The mapper does not contain spreadsheet column letters, and no component knows Sheet headers.

## Live Sheet repository

`getLiveEnpaniLibraryContent` imports both tabs from one lossless XLSX export, validates the public projection and caches its compressed form for 60 seconds. It returns audios, editorial collections, featured links, ordering, a content hash and successful-sync timestamp. The real two-row Featured Audios headers and legacy single-row fixtures are supported. React request memoization shares the snapshot across layout, metadata and page reads. See [sync report](SYNC_AND_NAVIGATION_2026-12-06.md) for failure handling and the accepted distributed-cache limitation.

The Main Table’s first currently blank-headed column is mapped at the repository boundary as `EnPani #`; it is public and displayed wherever supplied. The current Sheet has a duplicate number (`288`) and a blank number row, so it is not used as internal identity. A future immutable Record ID will replace the row-based migration identity without changing the UI contract.

The primary-taxonomy service derives Main Category → Subcategory while preserving exact values. It applies only the explicit Group Headings order for values that match exactly, then retains any otherwise-unconfigured source values in first-seen order. Unclassified records remain in the underlying catalogue but are absent from the public category directory by design.

`/new-arrivals` selects the highest 20 distinct valid positive integer EnPani numbers in numeric descending order, independent of Main Table row order. Invalid/blank numbers are excluded and the source is not mutated. This replaces the former last-20-rows rule at the owner's request.

## Search

Phase 4 adds a server-rendered search route that reads URL query parameters in its Page Server Component. `lib/search/catalogue-search.ts` creates a normalized matching index only; it never rewrites stored or rendered source text. Search considers public titles, translations, both classification systems, Question, Tags, and approved future enrichment fields. Its visible filters are intentionally limited to Main Category and Subcategory; Main Group and Sub Group remain searchable text but are not public filter controls.

The search route returns only one paginated page of public records. It has no client-side full-catalogue payload and no access to editorial metadata. The index includes EnPani number, both titles, full summaries/transcriptions, tags, public classifications, explicit collection memberships, and other mapped public metadata. Derived normalized fields use a WeakMap per record; query terms are prepared once. Exact number matches rank first, including `#3759` and `EnPani 3759`. Duplicate record IDs are removed; different source records sharing a number remain separate.

Number ranges compare numeric values inclusively and combine with text and exact category/subcategory filters using AND. Invalid number ranges return visible validation errors, including direct malformed URLs. Date search was removed at the owner's request on November 22, 2026: old date parameters are ignored and omitted from pagination links. Query-string pagination retains every supported filter.

The shared `SiteFooter` in the root layout displays the owner's exact independent-initiative disclaimer and a `mailto:enpanilibrary@gmail.com` feedback link on every page. It remains in document flow. The home page no longer displays the internal Sheet-refresh/privacy implementation note; synchronisation and privacy protections are unchanged.

## Read & Reflect

`lib/reading/written-content.ts` defines eligibility and the three independent source sections. `/read-reflect` filters the complete sheet catalogue for any nonblank written field, then searches/filters and paginates 16 unique records. Cards use original source text with a CSS-clipped preview, with no generated summaries. `/read-reflect/[audioSlug]` shares the listening record's slug and renders available sections only, with anchor navigation and a Listen to Original EnPani link. Missing/ineligible records return 404.

Written content is rendered as escaped React text with `white-space: pre-wrap`, never HTML or Markdown execution. Listening pages expose section links instead of full descriptions; collection entries expose Listen and the available reading links without changing their membership or sequence. The same 60-second server snapshot supplies search, reading, listening and collections. The live cache key has a schema version so deployment of new field mappings does not reuse older cached record shapes. No CMS, separate content copy or Sheet writes are introduced.

## Collections

Collections are derived from the explicit Group Headings Collection Name/Parts configuration and normalized Main Table Collection Name/Part memberships. Presentation-only serials, trailing subtitle and NEW metadata are parsed separately. Case/whitespace-normalized keys provide stable collection identity/URLs and existing links redirect. Ambiguous keys fail validation. They are not generated from Main Category, Subcategory, Main Group, or Sub Group.

Collection configuration is validated for unique IDs/slugs, matching part ownership, and explicit positive part ordering. Collection parts refer to source-backed application audio IDs only; resolution maintains the editorially supplied part and audio order. `/collections` and `/collections/[collectionSlug]` render the live editorial journeys.

## Audio details and playback

Phase 6 adds `/audio/[audioSlug]`, a server-rendered record view reached from catalogue, search, and collection lists. It displays the Enpani number and title, plus only public source-backed metadata and available reading links. Full descriptions/transcriptions belong on Read & Reflect pages. It does not use generic or invented artwork. Its embedded-video section deliberately relies on the record-facts bottom divider rather than adding a duplicate divider of its own.

`AudioSourceActions` selects direct audio; Play video activates a controlled YouTube embed. Both use the root `PlaybackSession`, which owns one native or YouTube transport and a mixed-media queue. Journey/part queues follow explicit part/listening order and support completion transitions, audio-first fallback, skip/error deadlines, autoplay-blocked recovery, progress/seek, previous/next and summaries. Pause retains the session; Stop clears the queue/reset time; Close dismisses it. The root-layout bar persists through navigation and reserves its measured document space. It does not download, proxy, or store media. See [Curated Journeys](CURATED_JOURNEYS.md) for contracts, provider limits and verification scope.

The server builds navigation from the same public snapshot. Desktop Categories, Collections and Read & Reflect have adjacent child panels; New Arrivals lists 20 numeric-descending records. Links navigate directly, while separate buttons expand children. Mouse hover, clicks, keyboard arrows/Tab, Escape and outside dismissal are supported. Native bounded overflow handles wheel/touch scrolling without intercepted touchmove events.

At widths up to 1100px, or on coarse/no-hover devices, a left sliding drawer replaces the old two-column expansion. Category/subcategory and journey/part levels stay inside the drawer, with View All, pinned back/close controls, focus containment/restoration and inert background content including the player. Native drawer scrolling is independent; body scrolling is locked only while open. Existing part anchors have scroll margins. The player remains outside the navigation subtree.

## Catalogue scale and caching

At 5,000+ records, the server will cache one validated catalogue snapshot and serve paginated query results. It will not fetch a full Sheet per visitor or send the full catalogue to every browser. Search and taxonomy indexes will be derived from that cached server-side snapshot. Audio files stay at their external host.

## Live Google Sheets

The integration reads one public workbook export server-side, with no service account or browser credential. `fflate` and `fast-xml-parser` read the selected worksheets; Node gzip compresses validated public data for Next `unstable_cache`, tagged `enpani-live-library` for protected invalidation. The old Visualization adapter remains for legacy tests, not production retrieval.

`POST /api/revalidate` accepts only `Authorization: Bearer <REVALIDATION_SECRET>`. It invalidates the live-library tag plus library routes after a confirmed edit; it returns no catalogue, source data, or credential data.

## Production quality

Phase 8 adds a central public-site configuration module. `NEXT_PUBLIC_SITE_URL` must be a valid root HTTP(S) origin before canonical metadata, indexing, `robots.txt`, or `sitemap.xml` are enabled. Without it, crawling is deliberately disallowed so a Vercel preview or an unknown domain cannot accidentally become canonical.

The sitemap is generated from the public catalogue, exact source-backed categories, and separately supplied collections. It remains below the standard sitemap limit at the planned 5,000+ record scale. Next response headers set content-type, framing, referrer, and unused-device-permission protections without constraining unknown future approved media hosts.
