# Search, Read & Reflect, and Touch Navigation Implementation Plan

**Goal:** Search every public field, read sheet-authored content separately from listening, and browse menus with touch.

**Architecture:** Retain the server-side public Google Sheets adapter, its 15-minute cache, existing record IDs/slugs, player, taxonomy and collection ordering. Extend the same records with separate English and Tamil transcription fields. Search before pagination; render written content as escaped text. No new dependency or spreadsheet write.

**Spec:** The user's November 2, 2026 request in this session.

## Findings

- `lib/search/catalogue-search.ts` omits `audioNumber`; its token matcher therefore cannot find numbers unless another field contains them.
- The live Main Table has 3,977 rows, including #3759; English Transcription and Tamil Transcription already exist. Neither is mapped today.
- There is no publication-date field in the live Main Table. Date filters must report unavailable. Do not infer dates from audio numbers, collection order, imports or file paths.
- The live library uses `unstable_cache` with a 900-second revalidation interval. Refresh is request-triggered and can initially serve stale data during background regeneration.
- Desktop navigation unconditionally handles pointer enter/leave and category links navigate on first tap; the mobile menu contains no category browser. Native selects already provide search filters.

## Tasks

- [x] Add regression tests for number lookup/ranking, full-field English/Tamil search, deduplication, inclusive/open number/date ranges, invalid ranges, combined filters and transcription import.
- [x] Extend `lib/domain/audio.ts` and `lib/data/mappers/main-table.ts` with independent `englishTranscription` / `tamilTranscription`; preserve original nonblank written strings, including line breaks. Bump the live cache schema key so old cached objects do not hide new fields.
- [x] Extend `SearchQuery`, query URL parsing/serialization, validation, field matching and filters. Normalize search indexes only, cache normalized fields in a WeakMap, rank exact numbers ahead of text results and deduplicate by record ID.
- [x] Keep GET search controls/category selects. Add expandable number/date controls and Clear Filters. Disable date inputs with an explanation when no reliable `publishedAt` exists. Reject active unavailable dates and invalid ranges with visible messages; retain all filters in pagination URLs.
- [x] Create reading eligibility/content helpers and `/read-reflect` listing with shared search, pagination and source-text previews clipped visually in CSS. Add `/read-reflect/[audioSlug]` using the existing audio slug and separate anchored sections for available written fields, plus Listen to Original EnPani. No content generation or HTML injection.
- [x] Replace full playback descriptions with reading links; add Listen and available reading links in curated collections without reordering records. Add desktop/mobile Read & Reflect navigation, sitemap entries and revalidation paths.
- [x] Add regression tests for touch pointer lifecycle and tap-accessible subcategories. Use mouse-only hover, explicit category expansion, outside/Escape dismissal, bounded native scroll areas, scroll containment, and mobile category/subcategory disclosure controls. Preserve link destinations, mouse wheel and keyboard access.
- [x] Run lint, types, unit/component tests and production build. Run Playwright on desktop/mobile plus tablet portrait/landscape touch emulation; test swipes through CDP where available, scrolling then selecting, native search filters, reading/listening/collection navigation and accessibility. Record real-device limitations honestly.
- [x] Update Google Sheets, data model, UI, architecture and testing documentation with sync timing, existing transcription columns, unavailable dates, source-only editing and tablet verification steps. Review the final diff.

## Validation examples

`3759`, `#3759`, `EnPani 3759` must prioritize #3759 even if a different record mentions 3759. `50–100` includes both boundaries. Dates compare strict calendar days only and never use JavaScript's locale-dependent date guessing. Missing dates are excluded only when a valid date filter is active. Description-only, English-only, Tamil-only and mixed records are eligible once; whitespace-only records are not eligible. No reading page for ineligible records.

## Release scope

The user authorized implementation and documentation in this turn; no spreadsheet modification is required for the three written fields. A publication-date column name/format needs user confirmation before changing Sheet structure or enabling its production mapping. Commit/push follows the established repository workflow only after verification.
