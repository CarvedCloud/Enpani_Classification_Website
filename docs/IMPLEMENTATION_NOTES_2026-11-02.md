# Search, Read & Reflect, and tablet navigation

## Delivered behavior

The existing full-catalogue search omitted `audioNumber`. Number queries depended on accidental matches in other fields. It now indexes the number explicitly, accepts `3759`, `#3759` and `EnPani 3759`, and ranks exact numbers first. Search includes full source summaries/transcriptions, both titles, taxonomy, tags and public metadata before pagination. The derived normalization never changes source content. Results identify matching fields.

Advanced Search adds inclusive/open-ended number ranges, validation and Clear Filters. The date comparison engine handles valid ISO calendar days, open boundaries, missing dates and combinations with other filters. **Live date controls are disabled:** the inspected Main Table has no publication-date column. No replacement date was invented. To enable live date filtering, the owner must confirm the original publication-date source, header and format before a mapping or Sheet structure change is made.

The existing `Description`, `English Transcription` and `Tamil Transcription` columns now map independently. Read & Reflect lists each eligible record once and provides original, safely escaped written content in separate anchored sections. Content is maintained only in Sheets; there is no migration, rewriting or duplicate editorial copy. Description remains an English Summary even if an older cell contains a longer text. Playback focuses on listening and links to the available reading sections. Curated Collections retain their parts and audio order and gain Listen/reading links to the shared records.

Tablet navigation now uses mouse-only hover and explicit touch expansion, bounded scroll areas with native vertical touch scrolling, scroll containment, native compact-menu disclosures and keyboard access. No touchmove event is cancelled. Existing mouse-wheel behavior and route links remain available. The existing audio provider/player was not changed.

The same server-side public Google Sheets adapter and 15-minute cache supply all views. After expiry the next request triggers refresh; it may receive the previous snapshot during background regeneration. A subsequent request gets updated content. Reload already-open pages. Protected on-demand revalidation remains available. No scheduled sync, CMS, Google credential in the browser or new dependency was introduced.

## Verification and limitations

Lint, production build and diff whitespace checks passed. The final unit/component run passed 80 tests in 20 files. The final full Playwright run passed 48 cases with 4 expected desktop/mobile applicability skips. Tests cover search prefixes, Unicode, complete written content, ranges/validation/combinations, 6,000 records, reading eligibility, safe rendering, listening/reading/collection links, keyboard and mouse scrolling, and actual emulated finger swipes in all four tablet layouts. Mobile/desktop reading layouts were visually checked. See `docs/TESTING.md` for reproduction commands and exact coverage.

Native WebKit was downloaded and attempted, but crashes on this host before any page loads (`Bus error: 10`). Passing iPad-sized projects use Chromium touch emulation and do not establish Safari compatibility. Physical Android/iPad testing and real-device media playback remain manual checks. Date-engine tests use fixtures; no working live date filter is claimed.

No Google Sheet change is needed for written content: both transcription headers already exist. Keep entering and editing all content there. Confirm a genuine publication-date field before enabling dates; `Publication Date` in `YYYY-MM-DD` is a recommendation only and is not currently mapped or added to the Sheet.

## Files changed or added

Routes and styles:

- `app/search/page.tsx`
- `app/read-reflect/page.tsx` (new)
- `app/read-reflect/[audioSlug]/page.tsx` (new)
- `app/audio/[audioSlug]/page.tsx`
- `app/collections/[collectionSlug]/page.tsx`
- `app/api/revalidate/route.ts`
- `app/sitemap.xml/route.ts`
- `app/globals.css`

Components:

- `components/layout/site-header.tsx`
- `components/layout/mobile-category-browser.tsx` (new)
- `components/search/search-controls.tsx`
- `components/search/result-pagination.tsx` (new)
- `components/taxonomy/audio-list.tsx`
- `components/reading/article-card.tsx` (new)
- `components/reading/reading-content.tsx` (new)
- `components/reading/reading-links.tsx` (new)

Data and services:

- `lib/domain/audio.ts`
- `lib/data/mappers/main-table.ts`
- `lib/data/repositories/audio-repository.ts`
- `lib/data/google/live-enpani-library.ts`
- `lib/search/catalogue-search.ts`
- `lib/reading/written-content.ts` (new)

Tests and configuration:

- `playwright.config.ts`
- `tests/unit/catalogue-search.test.ts`
- `tests/unit/main-table.test.ts`
- `tests/unit/reading-content.test.ts` (new)
- `tests/components/search-controls.test.tsx`
- `tests/components/site-header.test.tsx`
- `tests/components/reading-content.test.tsx` (new)
- `tests/e2e/library.spec.ts`
- `tests/e2e/improvements.spec.ts` (new)
- `tests/e2e/tablet-navigation.spec.ts` (new)

Documentation:

- `docs/ARCHITECTURE.md`
- `docs/CONTENT_GUIDE.md`
- `docs/DATA_MODEL.md`
- `docs/GOOGLE_SHEETS.md`
- `docs/TESTING.md`
- `docs/UI_DESIGN.md`
- `docs/superpowers/plans/2026-11-02-search-reading-touch.md` (new)
- `docs/IMPLEMENTATION_NOTES_2026-11-02.md` (this report)
