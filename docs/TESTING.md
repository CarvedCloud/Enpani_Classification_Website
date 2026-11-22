# Testing

Quality gates are:

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Current unit coverage checks:

- exact Unicode preservation;
- preservation of source classification values apart from allowed surrounding-whitespace trimming;
- no invented audio sources for blank source cells;
- coexistence of direct and YouTube source records;
- immutable Record ID preference and source-row fallback;
- removal of editorial fields from public records;
- local repository lookup behavior.
- accessible mobile-menu state and disabled unbuilt navigation.
- quoted CSV parsing, exact Unicode preservation, and blank trailing-row exclusion;
- actual supplied CSV record/classification counts;
- no public leakage of source references or editorial metadata;
- preservation of spelling/case variants as separate taxonomy values;
- exact category filtering and safe catalogue pagination.
- Unicode, punctuation, whitespace, Tags, and Question search matching;
- exact-value filter behavior that keeps source variants separate;
- server-rendered GET search controls and result pagination.
- collection configuration validation, ordering, explicit audio resolution, and unresolved-reference reporting;
- an empty local collection repository until editorial mappings are supplied.
- direct-source selection, YouTube-source selection, and safe duration formatting;
- direct playback activation through the shared native player, and YouTube-only behaviour without an incorrect native playback control;
- persistent-player pause, stop-to-start, and close controls;
- final-source-row New Arrivals selection and reverse display ordering;
- privacy-enhanced YouTube embed URL conversion and a featured-audio journey from `View Enpani` to its embedded video;
- accessible Categories-menu opening, exact source-backed category routes, and hover/focus subcategory disclosure.
- public About navigation, the complete supplied section structure and responsive reading layout;
- a video-detail layout with no duplicate divider and a reduced audio-detail title scale;
- public Main Table EnPani # identity, `Audio link`/`Video link` source enrichment (including existing header variants), and explicit collection-membership mapping;
- public Visualization-feed parsing, exact Unicode preservation, Group Headings category/subcategory ordering, collection parts, featured YouTube entries, and revalidation-secret verification.
- public-site URL validation so canonical indexing cannot activate on an unknown domain;
- browser journeys for home featured audio, search filters, category-menu hover/scroll behavior, audio detail without generic artwork, live New Arrivals, live collections, and mobile navigation/hero placement;
- automated axe checks for serious and critical accessibility violations on representative public pages.

The deployed browser journeys use the supplied public Sheet. The older local CSV remains a fixture for importer regression tests. Player component tests stub native media methods and verify direct playback activation, pause, stop and close. They do not assert that remote audio bytes are audible on real devices.

Playwright uses `127.0.0.1` locally; that development-only origin is listed in Next's `allowedDevOrigins` so browser tests can load Next development assets. It does not affect deployed production origins.

## Final content/search updates — November 22, 2026

- Lint, type checks, production build, diff whitespace checks and all 80 unit/component tests passed.
- Full Playwright suite: 54 passed, 4 expected desktop/mobile applicability skips.
- New `tests/e2e/final-updates.spec.ts` checks the exact footer disclaimer and mailto destination across home, categories, search, audio playback, Read & Reflect (listing and reader), collections (listing and detail), and About.
- Both search forms expose only number ranges in Advanced Search; existing combined text/category/range, pagination, open boundaries, validation and reset tests remain. Retired date URL parameters are ignored and omitted from pagination; date filtering logic is removed.
- About headings, bullet list, closing text, horizontal-overflow absence and footer non-overlap are checked at 390px, 800px and 1280px widths. Full-page screenshots were visually reviewed on phone and desktop layouts. Axe found no serious/critical violations on About; existing representative-page checks also passed.
- The public Sheet-refresh/privacy note is absent on tested pages. Data sync, importers, collection ordering, classifications, privacy and the audio provider were not changed.

The email is a standard `mailto:enpanilibrary@gmail.com` link. Tests verify the correct destination; they do not launch a user's installed email application. OS email-handler setup and physical-device Safari rendering still require manual verification. Tablet checks use the existing Chromium touch emulation; no new real-device claim is made.

## Historical search, reading and tablet verification — November 2, 2026

This section records the earlier release. Date controls and date-engine tests described here were subsequently removed on November 22, 2026; current tests retain number/text/taxonomy filtering and ignore retired date URL parameters.

- `npm run lint`: passed.
- `npm run test`: 80 tests passed in 20 files.
- `npm run test:e2e -- --reporter=line --workers=2`: 48 passed, 4 intentionally skipped because desktop-only/mobile-only cases do not apply to the opposite project.
- `npm run build`: passed, including both new Read & Reflect routes.
- `git diff --check`: passed.

The new tests exercise exact numbers with all requested prefixes; Tamil/English titles; full descriptions and both transcriptions; tags and taxonomy; partial/case-insensitive matching; exact-number priority; deduplication; a 6,000-record catalogue; inclusive and open number/date ranges; invalid boundaries/dates; combined text/taxonomy/number/date filters; pagination URLs and visible Clear Filters resets.

Date tests use explicit ISO calendar-day fixtures. There are no reliable live publication dates, so live browser tests verify that the date controls explain their disabled state. No live publication-date filtering is claimed.

Reading unit/component tests cover summary-only, English-only, Tamil-only, mixed, empty and whitespace-only records; exact Unicode/paragraph preservation; safe rendering of literal markup; available-section navigation and the original listening URL. Live browser journeys cover summary-only #3759, English-only #562, mixed English/Tamil #37, summary/Tamil #901, and no-content #2 (reader returns 404; listening remains available). Collection entries reuse the same readers. Axe checks found no serious/critical violations on the tested pages. Small-screen reading and desktop layouts were also inspected visually.

Tablet tests use Android and iPad-sized viewports in portrait and landscape, Chromium touch emulation, actual CDP touch-start/move/end input for finger swipes, scroll-position assertions, background-scroll containment, selection after scrolling, subcategory expansion and native filter selection. Existing desktop mouse-wheel tests assert the menu actually scrolls. A keyboard journey enters a selected subcategory panel, tabs to its links and returns focus with Escape.

**Safari limitation:** native WebKit iPad emulation was attempted after downloading the matching browser. The host's frozen macOS-14 ARM WebKit executable exits with `Bus error: 10` before opening a page. The passing `ipad-*-chromium` projects validate iPad layout dimensions and touch input in Chromium, not Safari. Neither a physical Android tablet nor a physical iPad was available. No real-device playback or Safari swipe result is claimed.

On a supported WebKit host:

```bash
npx playwright install webkit
ENPANI_TEST_WEBKIT=1 npm run test:e2e -- --project=ipad-portrait-webkit --project=ipad-landscape-webkit
```

The WebKit automation branch checks taps, overflow scroll positions and selection, but Playwright WebKit does not expose a native swipe API; real iPad swipes remain a manual check.

## Manual tablet check

1. Reload the deployed site after deployment. In portrait, open navigation, then Browse categories. In a wide landscape layout, tap Categories directly.
2. Swipe through the main-category list to its last item. The menu should remain open, the page behind it should stay still, and the last item should be selectable.
3. Open The Bigger Picture using its disclosure (compact menu) or its arrow button (wide menu). Reach and select its final subcategory; verify the category page and selected subcategory.
4. Repeat in the other orientation, and verify deliberate close/reopen. On a laptop, verify mouse-wheel scrolling and keyboard Tab/Enter/Escape.
5. Search `3759`, `#3759` and `EnPani 3759`. Apply 50–100 in Advanced Search, select a category, then Clear Filters. Confirm visible inputs reset as well as the results.
6. Open Read & Reflect; read #3759 and #37. Follow the section links and Listen to Original EnPani, then return using Read Summary or a transcription link. Check Tamil paragraphs and scroll to the end of long text.
7. From a curated collection, use Listen and the available reading links. Start an actual supplied direct-audio source, navigate to another page, and verify the existing mini-player controls and sound on the device.
