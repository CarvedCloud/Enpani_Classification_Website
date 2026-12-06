# Synchronisation, journey reconciliation and navigation — 6 December 2026

## Outcome and investigation boundaries

The live worksheet was read without making any changes. The production-build pages were reconciled against all **five journeys, 37 parts and 268 memberships**. Every part matched its expected EnPani numbers and listening sequence, with zero missing, unexpected or duplicate displayed records. The full per-part expected/actual lists are in [reconciliation results](RECONCILIATION_2026-12-06.json).

The original deployed pages were genuinely stale relative to the current worksheet: In His Hands displayed zero records instead of 11; Completing What We Begin displayed one instead of seven; Effort, Grace and the True Meaning of Success displayed zero instead of eight. Fresh imports through the existing matching logic already produced the correct memberships. Blank classifications or missing media links were **not** filtering these records out. No source-row limit or separate production CSV fallback was found.

### Confirmed defects versus unproven historical causes

- **Confirmed source-loss defect:** Google's Visualization feed infers one type per column. Current underscore listening orders, including `#3997`'s `5_10`, arrived as null. Visualization CSV output also lost these values; switching only to that CSV endpoint would not fix it.
- **Confirmed ordering defect:** the application used `Number()` for listening identifiers. Decimal ordering cannot represent part/item sequence correctly; underscore strings fell through to fallback order.
- **Confirmed freshness discrepancy:** deployed memberships differed from current source rows, while current normalization resolved the affected mappings correctly. Previous code fetched two independent tab feeds, had a 15-minute stale-while-revalidate cache and no source/success version indicator. Persistent client layouts could also keep older navigation between page visits.
- **Historical intermittency is not fully attributable:** production refresh logs and historical export revisions were unavailable. A race between Vercel instances, upstream tab-specific caching or a failed historical refresh cannot be distinguished conclusively from these observations. These possibilities are not presented as proven facts. The former code cached one processed object, but its two inputs could have different freshness. No evidence established a cache-size overflow; compression is preventive protection, not a claimed historical cause.

The ordering/source-loss bugs are independent of stale collection membership: losing an order changes sequence, not membership. Collection normalization already handled serials, subtitles, case, whitespace and `(new)`; it was retained and regression-tested rather than replaced without evidence.

## Code-level changes

| Area                      | Files and behaviour                                                                                                                                                                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lossless import           | `lib/data/google/library-workbook.ts`: reads both tabs from one XLSX export; preserves mixed text/numeric orders, rich/plain Unicode text and sparse rows. Numeric cells such as `3997.0` retain their existing public representation `3997`.                                          |
| Snapshot processing/cache | `live-enpani-library.ts`, `library-snapshot.ts`: validate all public indexes before caching; gzip/base64 only public data; content hash, successful timestamp, 60-second cache, request memoization, worker-local coalescing and older-timestamp guard; explicit success/failure logs. |
| Headings                  | Supports the real two-row Featured Audios headers as well as legacy combined-header fixtures. No Sheet structure change.                                                                                                                                                               |
| Journey order/diagnostics | `listening-order.ts`, `collection-diagnostics.ts`, `live-collections.ts`: tuple ordering, stable numeric tie-breaks, duplicate number/order and unmatched-mapping diagnostics; no filtering by taxonomy/media. Duplicate numbers within a part display once.                           |
| Navigation                | `lib/navigation/library-navigation.ts`, shared header/navigation components and `app/globals.css`: generated desktop child panels and multi-level mobile/touch drawer.                                                                                                                 |
| Visible refresh/status    | `app/api/library-status/route.ts`, `library-refresh.tsx`, root layout/footer: lightweight version checks and actual Last synced in IST. The shared audio provider remains mounted.                                                                                                     |
| Dependencies              | Two server-side parsers, `fflate` and `fast-xml-parser`; built-in Node gzip. No CMS, media storage, new credentials or external database.                                                                                                                                              |
| Regression coverage       | Unit/component tests plus navigation, tablet, journey and opt-in production-cache browser tests. Existing tests updated only for the intended drawer/DOM changes and current ten-part Growth configuration.                                                                            |

The original worksheet, taxonomy strings, written content, source URLs, reading pages, journey identity/legacy aliases, NEW-marker authority and shared playback architecture remain intact. All source content is still authored only in Google Sheets. The old Visualization adapter is retained for legacy test fixtures, not production retrieval.

## Refresh and caching strategy

1. One public workbook request retrieves both relevant worksheets. No fixed Main Table row limit is used.
2. The importer rebuilds records, memberships, taxonomy ordering, featured links and navigation inputs together. Invalid/missing required structure or an empty core dataset throws rather than publishing an incomplete fallback.
3. Only validated public data is compressed and cached. The workbook's other/private fields never enter the cache or browser payload. The current compressed entry is about 655 KB. Oversize entries are rejected before cache publication.
4. Cache expiry is **60 seconds**, request-triggered. The first stale request can receive the last successful data while a background refresh runs. Under active traffic, allow **approximately 1–2 minutes plus export/processing time** for an edit to appear. This is not a scheduled job or a hard deadline; inactivity and source failures extend it.
5. Visible browser sessions check status once per minute. New content or a newer successful timestamp refreshes server content and persistent menus/footer without remounting the player. Already-open menus may remain at their previous version until that check.
6. Failed background refreshes throw and log a diagnostic; Next retains its previous valid persistent entry and timestamp. There is no static CSV/empty-list fallback. A genuinely cold cache with an unavailable source fails visibly rather than inventing content.
7. Protected `POST /api/revalidate` still marks the cache stale. It does not claim to synchronously retrieve the new worksheet.

### Accepted infrastructure limitation

The owner explicitly chose **“Keep current infrastructure; document the remaining limitation.”** No shared ordering/compare-and-swap store was added.

Request memoization, coalescing and older-timestamp rejection protect a request/worker, **not every independent Vercel instance**. The public workbook export exposes no reliable ordered source revision. A delayed request in another instance could complete later with older content and receive a newer completion timestamp; the content hash identifies data but cannot order source history. Therefore strict global never-roll-back consistency is not guaranteed. A durable versioned snapshot store with compare-and-swap or a coordinated single writer would require a separately approved infrastructure change. This report does not label the historical intermittent issue permanently resolved merely because deployment or the local observation succeeded.

Existing audio record IDs still use the documented source-row migration bridge where immutable Record ID is absent. Sorting the worksheet no longer affects numeric New Arrivals or normalized journey membership, but a later identity migration is still needed to guarantee audio shared-link stability after arbitrary row moves/title edits. No such migration or Sheet modification was made here.

## Reconciliation

Numbers below are per-part membership counts, in the source-defined part order; every count and exact number sequence was compared with the rendered production-build pages.

| Journey                              | Expected = actual, by part            | Missing / unexpected / duplicates / order discrepancies |
| ------------------------------------ | ------------------------------------- | ------------------------------------------------------- |
| The Art of a Beautiful Family        | 3, 1, 8, 4, 1, 1                      | 0 / 0 / 0 / 0                                           |
| The Art of Spiritual Growth          | 9, 7, 8, 9, 13, 11, 6, **11**, 10, 14 | 0 / 0 / 0 / 0                                           |
| The Journey to Eternal Bliss         | 7, 3, 3, 8, 3, 3, 5                   | 0 / 0 / 0 / 0                                           |
| The Art of Becoming a Better Person  | 11, 13, 10, 7, 8, 10, 6               | 0 / 0 / 0 / 0                                           |
| The Art of Making Good Things Happen | 7, 7, 6, 9, **11**, **7**, **8**      | 0 / 0 / 0 / 0                                           |

`#3997` is included in Overcoming Obstacles and Failures. New Arrivals is **4011 through 3992**, numerically descending and unique, at inspection time. Reversing/sorting the downloaded data by category and subcategory produced the identical result; the live worksheet was never sorted or edited for testing.

Three duplicate listening positions are present in the source and logged, not hidden or corrected:

- Family / Bringing Up Children: `3.5` — #2406 and #2410.
- Better Person / Developing the Right Attitude: `2.12` — #389 and #614.
- Making Good Things Happen / Completing What We Begin: `6.1` — #662 and #4006.

All tied records remain available, using numeric EnPani-number order. No unmatched collection/part mappings were found in this snapshot. Blank source URLs affect playback availability only.

## Navigation

The existing six main destinations remain. Categories, Collections, Read & Reflect and New Arrivals now expand from the shared snapshot. Desktop has direct parent links plus adjacent subcategories, journey parts or written entries. NEW comes only from Group Headings; titles omit presentation serials/literal markers. New Arrivals lists the latest 20 numbers and available English titles, plus View All.

Phones, portrait tablets and coarse/no-hover devices use a left drawer (85vw, capped for larger screens). Successive levels stay inside it. Back/close controls remain outside the independent scroll region; background content/player is inert while open and body scrolling is restored on close. Taps select destinations; hover is not required. Escape/outside close, keyboard focus containment/restoration and arrow/Tab navigation are included. Existing collection part anchors and scroll margins provide direct part navigation. No touchmove interception or playback-provider remount was added.

## Testing and remaining verification

- Three actual production-cache intervals **passed**: successful snapshots at **12:52:17, 12:53:21 and 12:54:25 IST** retained revision `6f88a5eb5c7f269cce47`, mappings 11/7/8, #3997 and latest #4011. Each interval also checked eight concurrent status requests. This observation used one local production server, not multiple Vercel instances.
- `npm test`: **110 passed**, two opt-in live snapshot tests skipped in the ordinary offline run.
- Live workbook reconciliation: separately passed against the production-build HTTP pages, all **37 parts / 268 memberships**. Expected results use an independent reference matcher/comparator, not the production comparator.
- Controlled data tests: add/correct titles, classifications, existing/new/inserted/renumbered parts, remove/reassign mappings, subtitles, NEW markers, collection block order, mixed/duplicate listening orders and media-less records. Concurrent loader calls coalesce; failures reject without returning partial data and later attempts retry. An older candidate is rejected after a newer accepted snapshot over repeated simulated cycles. These tests do not claim distributed Vercel fault injection.
- Production-build browser suite: **60 passed**, six intentional skips (device-specific applicability and the separate opt-in cache-cycle test). Chromium desktop, Pixel phone and Android/iPad-sized tablet portrait/landscape emulation; fresh isolated contexts. Search, reading, source classifications, NEW/journeys/legacy URLs, queue controls, mocked YouTube/native transports, continued playback through menus, keyboard/wheel/touch selection, direct part scrolling, footer and serious/critical axe checks passed.
- `npm run lint`, `npm run typecheck`, `npm run build` and `git diff --check` passed before integration.
- WebKit was attempted but its installed binary crashed at launch with a macOS bus error. Firefox was attempted but the installed browser and Playwright protocol were incompatible. **Neither is reported as tested.** Chromium iPad emulation is not Safari verification. Real Android/iOS hardware, screen-reader testing and actual provider audibility/background playback remain manual checks.
- The dependency audit reports existing advisories in the dependency tree; broad dependency/framework upgrades were intentionally not mixed into this change. No advisory was reported for the two added parser packages in the production audit.

### Reproduce

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm start
# In another terminal:
npx playwright test --workers=3
ENPANI_WORKBOOK=/absolute/path/to/downloaded-workbook.xlsx ENPANI_RECONCILE_URL=http://127.0.0.1:3000 npm test -- tests/unit/live-reconciliation.test.ts
ENPANI_CACHE_CYCLES=1 npx playwright test tests/e2e/sync-cycles.spec.ts --project=chromium --workers=1
```

The cache observation is an explicit, three-minute opt-in test. It checks three actual expiry/regeneration intervals and concurrent status reads in one local production server; it is not a claim about multiple Vercel regions or historical production failures. Optional `ENPANI_TEST_WEBKIT=1` enables WebKit tablet projects on a compatible machine.

### Tablet acceptance check

1. Open the deployed site in a new private tab. Check Last synced in the footer.
2. Open the drawer; swipe to the last category, expand it, and select the last subcategory. Confirm the background page does not scroll.
3. Open Collections, select a journey and a late part. Confirm it scrolls to that part. Test Back, close, outside tap and orientation changes.
4. Open Read & Reflect and New Arrivals; reach the last item. Start audio, browse all menu levels, close, and confirm playback/pause/stop remain available.
5. On desktop, test hover, click, wheel scrolling, Tab/arrows and Escape. On a touchscreen laptop use taps without hover.
6. After a normal authorised Sheet edit, allow two minutes of active browsing plus export time, check the footer time and relevant content, then revisit after subsequent intervals. Report URL, EnPani number, observed footer time and device/browser if anything reverts.

No Google Sheet changes or new credentials are needed for this implementation.
