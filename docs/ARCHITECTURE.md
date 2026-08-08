# Architecture

## Layers

The application uses Next.js App Router, TypeScript, Tailwind CSS, Zod, Vitest, React Testing Library, Playwright, and Vercel.

```text
Routes and components
        ↓
Domain services (taxonomy, search, collections, player)
        ↓
AudioRepository interface
        ├── local fixture implementation
        └── Google Sheets implementation (Phase 7)
        ↓
Header-based mapper and Zod validation
```

Server Components are the default. The future player, menus, and search controls are client components. Google Sheets code will live in server-only modules and is never imported by client components.

Phase 2 adds the shared `SiteHeader` and `SiteFooter` layout components. `SiteHeader` is a narrowly scoped client component because its mobile menu has local interactive state; the homepage remains a Server Component.

Phase 6 adds a client-side `AudioPlayerProvider` at the root layout. It owns one native HTML audio element and a compact global player; it accepts only sources of kind `direct-audio`. Audio detail pages remain Server Components and render source actions only when the approved record supplies sources. A YouTube source opens externally and never attempts to use the native player.

## Data flow

1. A repository retrieves rows.
2. `mapMainTableRow` maps them by header names in one place.
3. Zod validates an `ImportedAudio` record.
4. `toPublicAudio` removes source-row and editorial fields before a browser payload is created.

The mapper does not contain spreadsheet column letters, and no component knows Sheet headers.

## Local CSV repository

Phase 3 adds `LocalCsvAudioRepository`, backed by the supplied `Enpani Classification - Main Table.csv`. Its parser reads the physical 19-column CSV safely, maps only the named per-audio headers, and ignores repeated blank helper/configuration columns. The first unnamed field is retained as an internal `sourceReference`, not an application identity. The repository emits `PublicAudio` only.

The primary-taxonomy service derives Main Category → Subcategory at request/build time while preserving source first-seen order and exact values. Its route slugs include a deterministic suffix so source variants cannot collide. Unclassified records remain in the underlying catalogue but are absent from the public category directory by design.

## Search

Phase 4 adds a server-rendered search route that reads URL query parameters in its Page Server Component. `lib/search/catalogue-search.ts` creates a normalized matching index only; it never rewrites stored or rendered source text. Search considers public titles, translations, both classification systems, Question, Tags, and approved future enrichment fields. Its current filters are limited to Main Category, Subcategory, Main Group, and Sub Group because those are the available source-backed facets.

The search route returns only one paginated page of public records. It has no client-side full-catalogue payload and no access to editorial metadata.

## Collections

Phase 5 adds a distinct `CollectionRepository` and local `content/collections.json` source. This source is intentionally an empty array until approved editorial mappings arrive. It is not generated from Main Category, Subcategory, Main Group, or Sub Group.

Collection configuration is validated for duplicate IDs/slugs, matching part ownership, and explicit positive part ordering. Collection parts refer to application audio IDs only; resolution maintains the editorially supplied part and audio order. `/collections` uses an honest empty state until published data exists, while `/collections/[collectionSlug]` is ready to render future journeys.

## Audio details and playback

Phase 6 adds `/audio/[audioSlug]`, a server-rendered record view reached from catalogue, search, and collection lists. It displays only public, source-backed values, with optional slots for approved future duration, language, speaker, and description. It deliberately uses a CSS library marker rather than invented artwork.

`AudioSourceActions` selects sources by `kind`: `direct-audio` activates the native Enpani player; `youtube` produces an external “Watch on YouTube” action; both can coexist on the same record. The global player supports pause/resume, seek, volume, rate, and queue navigation across direct-playable items. It does not download, proxy, or store media, and it does not expose Sheets or editorial data.

## Catalogue scale and caching

At 5,000+ records, the server will cache one validated catalogue snapshot and serve paginated query results. It will not fetch a full Sheet per visitor or send the full catalogue to every browser. Search and taxonomy indexes will be derived from that cached server-side snapshot. Audio files stay at their external host.

## Live Google Sheets

Phase 7 adds `GoogleSheetsAudioRepository`, using Google's official Node.js client only in server-only modules. It reads a configured Main Table with the read-only Sheets scope, validates every record through the same mapping boundary, and caches the public projection for one hour using Next's `unstable_cache` with the `enpani-catalogue` tag.

`catalogueRepository` selects the live repository only when all required Google variables are configured. If none are configured, it continues using the supplied local CSV. A partial configuration fails fast rather than silently publishing stale local content. Live imports require a nonblank, unique immutable `Record ID` for every titled row.

`POST /api/revalidate` accepts only `Authorization: Bearer <REVALIDATION_SECRET>`. It uses the catalogue tag plus route invalidation to refresh pages after a confirmed Sheet update; it returns no catalogue or credential data.

## Production quality

Phase 8 adds a central public-site configuration module. `NEXT_PUBLIC_SITE_URL` must be a valid root HTTP(S) origin before canonical metadata, indexing, `robots.txt`, or `sitemap.xml` are enabled. Without it, crawling is deliberately disallowed so a Vercel preview or an unknown domain cannot accidentally become canonical.

The sitemap is generated from the public catalogue, exact source-backed categories, and separately supplied collections. It remains below the standard sitemap limit at the planned 5,000+ record scale. Next response headers set content-type, framing, referrer, and unused-device-permission protections without constraining unknown future approved media hosts.
