# Enpani multimedia and worksheet transition

Historical release report. See the [December 15 review guide](MULTIMEDIA_2026-12-15.md) for the proposed changes to media markers and the retirement of Private Preview and Sync Now.

The Google Sheet remains the source of truth. No cells, columns, permissions
or Google Sheets features were modified. No extra storage, credentials or
Vercel environment variables are required for this release.

## Implementation by phase

| Phase | Change                                                                                                                                                                                                                                                                                |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | [Restore two-tab synchronisation](SHEET_SYNC_RECOVERY_2026-12-13.md) and add authenticated Sync Now.                                                                                                                                                                                  |
| 2     | Anchor each desktop dropdown to its parent, clamp to the viewport, use a compact single panel where appropriate, and close the previous menu when opening another. Existing touch drawer is preserved.                                                                                |
| 3     | Keep highlighted NEW badges; use muted amber text for IN PROGRESS and muted grey text for COMING SOON. Journey publication rules are unchanged.                                                                                                                                       |
| 4–5   | Support both worksheet layouts and ordered image, video and external-media cards. Built-in viewers support enlargement, maximise/restore and fullscreen where available. Audio pauses when an embedded or direct video opens; closing does not clear or auto-resume the Enpani queue. |
| 6–7   | Build Watch & Discover menus, shareable series and subgroup pages, previous/next links and related content from sheet order.                                                                                                                                                          |
| 8     | Resolve explicit media/audio mappings by group and reference, with regular Enpani playback and Play All on the subgroup page.                                                                                                                                                         |
| 9–10  | Apply server-side publication, filter links to hidden content and promote featured groups and subgroups without duplicate homepage cards.                                                                                                                                             |
| 11    | Extend guarded read-only Private Preview to hidden groups and subgroups. Keep the existing session, exit and Sync Now controls.                                                                                                                                                       |
| 12–13 | Verify legacy/current/revised layouts, run regressions, and document deployment and remaining limits.                                                                                                                                                                                 |

## Worksheet headings and editorial steps

| Column | Legacy Group Headings | Revised Group Headings |
| ------ | --------------------- | ---------------------- |
| AY     | Video Details         | Media Description      |
| AZ     | Video Link            | Media Links            |
| BA     | Video Thumbnail       | Media Thumbnail        |
| BB     | Video Group           | Media Group            |
| BC     | Related Content Link  | Media Subgroup         |
| BD     | —                     | Related Content Link   |

At the time of investigation, the live sheet used legacy AY–BB, BC
`Media Subrgroup` (recognized as a typo), and BD `Related Content Link`.
The editor can switch to the revised spellings without redeploying once this
release is live. If editing from the entirely legacy layout, move any prior
BC related links to BD **as part of the manual change**; only put subgroup
names in the revised BC. No BE is required. An unrecognized layout logs a
warning and omits ambiguous media without rejecting the catalogue.

- Use `Title (Subtitle) [Description]` in AY. Subtitle and description
  are optional. Enter AZ links and BD related links in order, separated by
  commas or newlines. Use URL encoding for a separator that is part of a
  URL. Use a direct public image URL with a recognized image extension;
  unrecognized valid HTTPS links display an original-media link.
- Keep `Library Introduction` as either the legacy group or the revised
  subgroup name. About displays the public introduction without requiring
  a featured flag.
- Use `(featured)` to promote the specific group or subgroup, and
  `(hidden)` to withhold it. Repeat the **same** group-level flag on every
  row for that group. Conflicting group flags withhold the group and appear
  in server logs. A hidden parent overrides child status. When a subgroup
  is the only featured item, its parent inherits a menu badge but does not
  get a second featured card.
- Main Table uses existing K **Special Category** and L **Special Reference**.
  For a single category, list references with commas or newlines. For more
  than one category, give explicit blocks such as `Category A: Ref 1, Ref 2;
Category B: Ref 3`, separated by semicolons or newlines. Do not use one
  unlabelled reference list for multiple categories. Preserve identifiers
  such as `4.10` and `09` as **plain text** so Google Sheets does not change
  their values before export. Recognized trailing legacy flags in K/L are
  ignored for matching and have no effect on publication.

## Code map and verification

- `lib/videos/{sheet-media,media-references,sheet-videos}.ts`: layout,
  providers, exact mapping, status and stable route identifiers.
- `lib/data/google/{library-workbook,live-enpani-library,publication}.ts`:
  both worksheets in one snapshot, server projection, safe related links.
- `app/watch-discover`, `app/private-preview/media`,
  `components/videos`, `lib/navigation` and `components/layout`:
  viewers, routing, menu and page integration. Home, About and sitemap use
  the same public projection.
- Regression suites: `tests/unit/sheet-media.test.ts`,
  `tests/unit/sheet-transition.test.ts`,
  `tests/e2e/media-directory.spec.ts`, and the existing navigation,
  playback and publication suites.

Verification on 13 December 2026: lint, type checking and the production
build passed. The default unit/component suite passed 130 tests (three
opt-in checks skipped). A separate workbook run passed 17 tests against
fixtures and a read-only export of the actual hybrid layout. The production
build passed 61 browser regressions with the live workbook (27 opt-in or
inapplicable skips), three revised-sheet fixture cases and six legacy-sheet
and sync fixture cases. The revised fixture covered playback coordination,
publication changes, reordering, direct URLs, no-store preview and logout.
The legacy fixture covered a temporary HTTP 503, recovery and Sync Now.
Browser coverage was Chromium desktop, Android phone emulation and Android
and iPad-sized tablet emulation in both orientations. Physical devices,
Safari and external provider playback were not verified.

Provider embeds are best-effort; if blocked, the original-platform link
remains available. The browser fetches remote images directly, and video
providers remain in control of playback and embedding permissions. The
workbook is publicly downloadable, so Private Preview protects website
routes, not information independently available from the workbook, media
hosts or previously published copies. No cross-instance revision or rate
limit guarantee was added. See the phase 1 report for the five-minute
request-triggered refresh, failure retention and timestamp evidence.

## Deploy and roll back

Deploy from GitHub `main` to the linked Vercel Production project. Keep its
existing server-only environment variables. Check Home, New Arrivals, the
About introduction, Watch & Discover and the authenticated Sync Now page.
Confirm a subsequent automatic sync using ordinary site traffic.

For emergency rollback, use
[Vercel Instant Rollback](https://vercel.com/docs/instant-rollback) to the
previous Production deployment (`4638a92` for the phase 1 fix when reverting
this release). That snapshot importer accepts both header layouts; dedicated
multimedia and mapping pages will be unavailable until the newer release is
restored. Rollback doesn't edit the worksheet. To restore automatic Production
promotion, undo rollback in Vercel after verifying the replacement build.

## 15 December follow-up: portrait videos and invitation

Paste YouTube watch, Shorts, or youtu.be links directly into the existing
AZ **Media Links** column. Public YouTube media use the same
privacy-enhanced iframe regardless of link format. During a successful
workbook import, a bounded server-side lookup asks YouTube's public oEmbed
endpoint for the canonical Shorts URL. That form reported portrait dimensions
for the Margazhi video even when the Sheet supplied its watch URL.
Lookups are cached for up to a day. If metadata is unavailable, inconclusive
or times out, a Shorts link defaults to 9:16 and other YouTube links to 16:9.
Some portrait watch videos may still be indistinguishable from landscape
videos using this metadata. No worksheet column or configuration is needed.

The common viewer uses the same fitted player in normal, maximised and
fullscreen modes. Resizing does not replace the iframe. YouTube's native
fullscreen remains available where supported; the site shows its own
fullscreen control only when the browser supports it. The original-platform
link remains available if YouTube does not play in the browser.

Home and About use the transparent flute PNG in the existing invitation.
Its external button remains the official link; only the duplicate link in
the shared footer was removed.

Review the preview on a phone: open **Welcome to Margazhi!**, start playing,
then try Maximise, Restore and YouTube's fullscreen button. Confirm that the
caption text is readable and that closing the dialog stops the video.

## 17 December follow-up: Glimpses of Wisdom

The public section is now **Glimpses of Wisdom**. Existing `/watch-discover`
links still work. On a series overview, the **Begin Your Journey** section
shows each promoted asset once and links to its topic on the same card.
The dedicated topic still carries all its distinct media and mapped EnPanis.
Changing an AY item from `(featured)` to `(introductory)` keeps it in
this section without making it a homepage highlight or giving it a NEW badge
on its own. An independently featured parent or subgroup keeps its own
promotion. Hidden content still takes precedence.

In BD **Related Content Link**, put each related destination on its own line.
For a public external link with a custom label use
`Display Title | https://example.org/discourse`. Plain HTTPS links and
`Category:`, `Subcategory: Main > Sub`, and `Collection:` references still
work. **Explore Further** preserves worksheet order, lists each resolved
destination once, and opens external links in a new tab. Website references
to missing or unpublished content are not shown.

Counts use `N EnPanis · M available to play`. The first number includes
mapped recordings without supported media; the second counts recordings
with a source supported by the player. A recording repeated across a journey
counts once in the total, but the authored playback sequence is unchanged.

The GitHub `main` branch deploys to Vercel Production. Verify the old URL,
the homepage highlights, the Margazhi topic and About introduction, and
open a collection and a search result after deployment. If a rollback is
needed, use [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)
and choose the preceding production deployment (commit `4df1178` if
rolling back this release). No worksheet data is touched by that rollback.
