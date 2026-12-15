# EnPani multimedia and publication — December 15 review

This release is for a development preview. Do not merge into `main` or promote it to Production without approval. The existing public workbook is the source of truth; no Sheet data, headings, formulas, or permissions were modified.

## Editorial guide

The live workbook export confirmed the final headings:

| Worksheet      | Column | Heading              | Role                                                                   |
| -------------- | ------ | -------------------- | ---------------------------------------------------------------------- |
| Group Headings | AY     | Media Description    | Title, optional subtitle and description, then per-row markers         |
| Group Headings | AZ     | Media Links          | Ordered image/video URLs                                               |
| Group Headings | BA     | Media Thumbnail      | Optional thumbnail                                                     |
| Group Headings | BB     | Media Group          | Group name, optionally `(featured)` or `(hidden)`                      |
| Group Headings | BC     | Media Subgroup       | Reference label, optionally `(sequential)`, `(featured)` or `(hidden)` |
| Group Headings | BD     | Related Content Link | Related destinations                                                   |
| Main Table     | K      | Special Category     | Mapping group                                                          |
| Main Table     | L      | Special Reference    | Exact mapping reference; add `(primary)` to each applicable reference  |

**There is no Media Title column.** In AY, use `Title (Subtitle) [Description] (featured) (introductory)`. Omit any optional element. Markers are case-insensitive and may appear in either order. With no bracketed description, a final non-marker parenthetical stays part of the title. Earlier video headings and the observed hybrid are still recognized. Legacy BC URLs remain related links; only a recognized Media Subgroup heading makes that column a subgroup.

- AY `(featured)`: the media itself receives a playable homepage card and prominent series placement. AY `(introductory)`: prominent series placement only. Both: one placement per section, with no duplicate in the regular series list. AY `(hidden)`: keep the row's media, artwork, copy and links out of public pages.
- BB and BC can separately promote a series or a subgroup. A visible featured descendant gives its ancestors NEW indicators without creating extra homepage cards. `(hidden)` wins at every level. Conflicting visibility within one group or subgroup withholds that group or subgroup and logs a diagnostic; inconsistent group promotional flags are reported, and an explicit featured marker still promotes a publicly visible group.
- Use BC `(sequential)` for the sequential series section; all other subgroups are thematic. Display order stays physical within each section, and Previous/Next traverse the complete public worksheet order. Margazhi's subtitle, signature and section labels are presentational configuration, not content or mapping. Discover EnPani Audio Library is published through normal group/subgroup rows, with no hardcoded menu entry.
- Do not turn identifiers like `4.10` or `09` into numbers in Sheets. K may have multiple category names. For multiple categories, write L as `Group A: Ref 01 (primary), Ref 02; Group B: Ref 03`; newlines also separate blocks. An unqualified list is supported for one category only. Other supported markers copied into K/L do not publish or hide records. A duplicate mapping is shown once, primary if any duplicate marks it primary. Primary and related lists each sort by EnPani number, and Play All combines them in that order.
- In BD, use one entry per line: `Category: Name`, `Subcategory: Category > Topic`, `Collection: Name`, or a full HTTPS URL. Old valid internal routes also work. Unresolved or hidden destinations are skipped and logged. AZ supports one URL per line or comma-separated URLs; commas inside a URL are preserved.
- The old Library Introduction placement and URL remain supported. When the old mapping is absent and the introduction has moved to Discover EnPani Audio Library, About uses the first released introductory video there (otherwise the first non-featured video). To explicitly designate an introduction from any other subgroup, mark it `(introductory)` in AY and include `/about` on its own line in BD. Ordinary series introductions require only the AY flag, not a fixed title, URL or subgroup.

## Website behavior and files

- `lib/videos` parses per-row media and references. `lib/data/google/publication.ts` resolves published destinations and filters every public content view. The common player in `components/videos/media-viewer.tsx` is used by new pages and the legacy video cards.
- `components/videos/media-detail.tsx` and `media-directory.tsx` render series, thematic/sequential sections, media and discourse links. Established routes remain; pre-marker sequential slugs are also accepted.
- `components/search/search-controls.tsx` and `lib/search/catalogue-search.ts` keep search and number ranges, restrict Subcategory to the selected category, and reset incompatible values.
- `components/layout/discourses-invitation.tsx` uses the supplied JPEG on Home and About. It has a black background, not an alpha channel. The shared footer links to the official site, opening separately without navigating away from EnPani playback.
- Curated Journeys, ordinary categories and audio search do not depend on special-reference visibility. Existing Journey status styling, responsive menus, Read & Reflect, New Arrivals and audio playback remain.

## Synchronisation and deployment

Both tabs continue to refresh together after five minutes on incoming traffic. The first stale request may see the prior snapshot while the export runs; visible pages check once per minute. Temporary failures retain the last valid snapshot and timestamp. Footer `Last updated` reports the actual successful time in IST. Diagnostics stay in server logs. A cold worker with no successful cached copy cannot serve the collection during a source outage, and there is no new cross-instance version store. The public workbook and externally hosted media can still be independently accessible.

On-site Private Preview and Sync Now are retired. The pre-existing protected revalidation endpoint is unchanged; ordinary visitors have no sync controls. The old password environment variable is unused by this release; leave Production configuration alone during review. If retiring the secret after rollout, retain a secure copy while the old release remains a rollback option.

Review the non-production Vercel deployment from the review branch. Check Watch & Discover, About, Search, audio playback, the new invitation and the footer. No canonical-domain or crawler setting was changed. After approval, deploy the reviewed commit through the normal Production branch workflow. Should rollback be needed, restore the previous Vercel Production deployment (baseline Git commit `ed12122`). This restores the old on-site preview controls as well. Rollback does not change the Sheet.

YouTube Shorts and Instagram reels use 9:16; direct video uses intrinsic metadata when available. Unknown embed ratios fall back to 16:9. Players retain provider-native controls; custom fullscreen is omitted when unavailable. Restricted providers still have original-platform links.

## Verification record

- Lint, type checking and the production-mode build passed. The final unit/component run passed 135 tests with the current live workbook import enabled (two other opt-in checks skipped). It includes a regression for the About introduction and its previously shared link after the introduction moved into Discover EnPani Audio Library.
- The live-workbook browser run passed 65 tests (25 fixtures or inapplicable cases skipped), covering existing search, Read & Reflect, categories, journeys, New Arrivals, playback and menu layout. Twelve revised-fixture checks passed across desktop and phone emulation, including portrait iframe sizing, publication changes, Margazhi, and withdrawal of the old routes. Nine legacy-fixture checks passed, including video cards, visibility and tablet drawer navigation.
- The current production site's successful timestamp advanced from 12:38:24 PM to 12:59:03 PM IST during read-only observations on December 15. These observations do not measure exact cadence. The review branch retains 300-second request-triggered revalidation. A controlled HTTP 503 retained the snapshot and timestamp and recovered after the source returned.
- Tests used Chromium desktop, phone and Android/iPad-sized tablet emulation. Physical devices, Safari/WebKit and real YouTube or Instagram playback permissions remain unverified. The responsive player tests use controlled embed responses.

The current Sheet contains both public and hidden group-level flags on rows for Margazhi with Andal. The site intentionally withholds that group until the editor sets a consistent BB status. If only certain references should be hidden, put those flags on their individual BC entries while leaving BB consistent. No worksheet edit is needed to keep the moved Library Introduction visible on About.
