# Journey publication, Watch & Discover and Private Preview

Historical documentation for the December 8–13 release. The [December 15 review release](MULTIMEDIA_2026-12-15.md) removes the on-site Private Preview and Sync Now features. Its preview for approval is a separate Vercel deployment.

The existing **Group Headings** worksheet remains authoritative. No worksheets,
columns, permissions, data or Google Sheet features were changed.

| Column | Existing heading     | Website use                                                                |
| ------ | -------------------- | -------------------------------------------------------------------------- |
| AI     | Collection Name      | Journey title, optional parenthetical subtitle, optional final status flag |
| AY     | Video Details        | `Title (Subtitle) [Description]`; subtitle and description are optional    |
| AZ     | Video Link           | HTTPS YouTube/unlisted/Shorts, Vimeo, or direct MP4                        |
| BA     | Video Thumbnail      | Optional HTTPS image; YouTube image or site placeholder otherwise          |
| BB     | Video Group          | Group label with optional final `(featured)` or `(hidden)`                 |
| BC     | Related Content Link | Optional HTTPS URL or internal path, including journey anchors             |

Rows are read from row 2 down, including after gaps. A legacy video needs
details, a supported URL and a group. The eligible public Library Introduction
appears on About whether or not it is featured. The website also supports the
new AY–BD layout; see [Multimedia and worksheet transition](MULTIMEDIA_2026-12-13.md).
AQ–AX remains untouched.

Journey flags are case-insensitive. Hidden wins; conflicting or malformed
recognized flags are hidden and logged. With zero mapped EnPanis a non-hidden
journey shows Coming Soon; otherwise Ongoing shows In Progress, New shows NEW
until manually removed, and unflagged is regular. Parts retain order and
show mapped counts, including entries without media. Empty parts have no
playback controls; populated but unplayable parts disable playback. Changing
a recognized flag does not change canonical journey or part URLs.

Featured videos appear once near the top of Watch & Discover, with their
group label, and in the compact homepage section. Videos and groups follow
worksheet order. The video modal loads players on demand, pauses Enpani
without clearing its queue, and never auto-resumes it. Original-platform
links are always available for player restrictions. Providers control
embedding, mobile playback and availability. Vimeo images require an
optional custom thumbnail; no external lookup or thumbnail proxy is used.

## Configure Private Preview in Vercel

1. Generate a fresh 256-bit password locally. On macOS this copies it without
   printing it: `openssl rand -hex 32 | tr -d '\n' | pbcopy`.
2. In the Vercel project, open **Settings → Environment Variables**. Add
   **PRIVATE_PREVIEW_PASSWORD** for Production as a **Secret** (or mark it
   Sensitive in the older UI), paste the generated value, and save. Do not use a
   `NEXT_PUBLIC_` prefix or put it in Git, the workbook, URLs or chat.
3. Redeploy once so Vercel applies the new variable. Store the password in
   a password manager, share it privately, and clear the clipboard.
4. On the site’s catalogue search page, submit the phrase **private preview**.
   Enter the password **only in the masked Preview password prompt**, not in
   the ordinary search field. Use the **Private Preview** menu in the
   **Preview Mode** bar to review hidden content or exit.

The server compares hashes in constant time, accepts only bounded same-origin
POST bodies and issues signed, HTTP-only, SameSite=Strict cookies (Secure on
Vercel). Responses do not serialize the password. Preview credentials do not
go through the search query or analytics. Sessions expire after 60 minutes.
Verification is limited to five attempts per client and fifty per worker per
ten minutes. Exit clears the current browser cookie and private playback; on
public pages, public audio queues are unaffected. It also revokes the token
on the receiving worker. **There is no distributed session store:** a copied
cookie cannot be globally revoked before its expiry with current infrastructure.
Rotating the secret and redeploying invalidates existing tokens on the new
deployment. Guarded routes recheck authentication, disallow shared caching
and prefetch, and recheck access when private browser history is restored.

## Visibility and synchronization

The server-only snapshot contains editorial and public records; all ordinary
routes, search, navigation and sitemap consume a filtered projection even when
the visitor is signed into preview. Hidden associations are stripped from
public audio records without hiding them. Related links to hidden internal
journeys are suppressed publicly. Private routes verify the session, and
unauthenticated requests cannot retrieve unpublished records.

The actual successful timestamp, five-minute request-triggered refresh, last
good snapshot on failure and worker-local rollback guards remain. The sitemap
now reads at request time. The protected revalidation endpoint marks the
shared snapshot stale rather than expiring each route, so a failed background
refresh can retain the previous version. A cold worker with no usable cached
snapshot cannot serve data during an outage. Expect changes in about five minutes under active
traffic, plus export time. Previously public data may persist until a new
snapshot is accepted. Cross-instance races, copies already delivered to a
browser, and search-engine archives cannot be globally revoked.

**The workbook itself is publicly downloadable.** Website hiding does not
protect its data or an unlisted URL known to someone else. To keep drafts
confidential later, restrict or separate them at the source and use narrowly
scoped server-only authenticated access. Neither change was made here.

## Implementation map

- Status and data projection: `lib/collections`, `lib/videos`, and
  `lib/data/google/{live-enpani-library,publication}.ts`.
- Preview: `lib/preview`, `app/api/private-preview`, `app/private-preview`,
  `components/preview` and `next.config.ts`.
- UI: home, About, Watch & Discover, shared journey views/navigation,
  video dialog/card, site styles, and the shared audio provider.
- Verification: unit tests, synthetic workbook preload, Playwright preview
  tests and existing browser regressions, without writing to Google Sheets.

## Verification record (8 December 2026)

- 118 unit/component tests passed; two optional historical live-snapshot
  checks were skipped. Lint, type checking and the production build passed.
- 60 browser regressions passed against the real workbook, covering existing
  search, reading, categories, journeys, playback, New Arrivals, direct URLs
  and the footer. Twenty fixture-only, opt-in or device-specific cases were
  skipped in that run.
- 13 focused browser tests passed on a local production build using synthetic
  worksheets. They covered public HTML/API/sitemap exclusions, wrong and correct
  masked login, expired cookies, logout and back navigation, a worksheet release
  and re-hide, a temporary source 503, last-good timestamp retention, portrait
  and MP4 dialogs, related links and tablet submenus. The duplicate transition
  test on the second project was intentionally skipped.
- Playback was exercised with deterministic transports and embed fixtures.
  External YouTube/Vimeo provider restrictions and actual playback on physical
  phones/tablets remain manual checks once the introductory link is supplied.
- Chromium desktop, mobile and Android/iPad-sized tablet portrait/landscape
  emulation were used. Extra Chromium iPhone viewport and touch-laptop
  navigation smoke checks passed. The installed Playwright WebKit version
  lacked its executable; Safari and physical hardware were not verified.
