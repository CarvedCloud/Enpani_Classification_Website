# Live Google Sheets integration

The deployed catalogue reads the supplied public Enpani spreadsheet server-side. No Google API key, service account, or browser credential is required. The spreadsheet ID and exact tab names are intentionally kept in `lib/data/google/public-enpani-sheet.ts`; a visitor never receives the raw spreadsheet response or internal fields.

## Current tabs and fields

`Main Table` is the per-audio source. Its current first blank-headed column is intentionally mapped as `EnPani #`; the number is displayed wherever the source supplies it. It is not yet a valid immutable identity because the current Sheet includes a duplicate `288` and a blank number row; internal route identity therefore uses the source-row migration bridge until a separately supplied immutable Record ID is added. The mapper reads:

```text
EnPani # | Title | Translated | Main Category | Subcategory | Audio link | Video link
Collection Name | Collection Part | Collection Part Order
Question | Tags | Description | English Transcription | Tamil Transcription
```

`Audio link` maps to a native-player `direct-audio` source and `Video link` maps to a YouTube source. The mapper also accepts the existing `Video Link`, `Direct Audio URL`, and `YouTube URL` variants. Blank source cells remain blank.

`Group Headings` is editorial configuration, not an audio table. It provides:

- the source order for Main Category and each category’s Subcategories;
- explicit Collection Name and Collection Parts; and
- Featured Audios: Enpani Numbers, titles, and YouTube links.

Collection audios use the same normalized collection/part keys on both tabs: presentation serials, trailing subtitles and the optional final `(new)` marker do not alter collection identity. Case and whitespace differences are normalized only for this matching. Ambiguous collection/part keys fail validation rather than mixing mappings. Group Headings physical block order controls collection order; Collection Part Order controls listening sequence. The app does not infer collections from taxonomy labels. See [Curated Journeys](CURATED_JOURNEYS.md) for naming, legacy URLs, NEW, playback and current single-membership-per-row limits.

## Refresh and reliability

The server retrieves one lossless XLSX export containing both worksheets, validates the catalogue and editorial mappings, and gzip/base64 caches the server-only snapshot for five minutes under `enpani-live-library`. The workbook export itself is never cached or sent to visitors; public surfaces consume only the filtered projection. The first request after expiry can return the previous successful snapshot while regeneration runs. Under active traffic edits normally appear after the five-minute interval, plus export/processing time and up to a minute of browser polling; no traffic means no refresh, and upstream failures extend the delay. Visible browser sessions check `/api/library-status` every minute and refresh server content/menus/timestamp without remounting the shared player. Footer Last synced is the actual successful retrieval/processing time in IST, not page/deployment time.

Concurrent refreshes are coalesced per worker, request memoization shares one snapshot across layout/metadata/page reads, and workers reject older cached timestamps after accepting newer ones. Failed background imports retain the previous successful persistent cache entry and timestamp; no empty or local CSV fallback is published. This is not distributed compare-and-swap: separate Vercel instances can still race, and the export supplies no ordered source revision. The owner explicitly chose to retain current infrastructure and document this limitation. See [consolidated report](SYNC_AND_NAVIGATION_2026-12-06.md).

To trigger revalidation before the normal interval, set `REVALIDATION_SECRET` in Vercel and call:

```text
POST /api/revalidate
Authorization: Bearer <REVALIDATION_SECRET>
```

The endpoint marks the shared cache tag stale (`revalidateTag` with the `max` profile); dynamically rendered routes, including Read & Reflect and the sitemap, then read the updated snapshot as soon as a refresh succeeds. It does not synchronously fetch new data; the next request starts refresh. It never returns sheet data or secrets. If the public sheet becomes inaccessible or breaks a required mapping, there is no silent fallback to local CSV data. A previous valid cached snapshot may remain available during failed background regeneration; a cold-cache fetch fails visibly. See [Publication and Preview](PUBLICATION_AND_PREVIEW.md) for editorial flags, and the [multimedia transition guide](MULTIMEDIA_2026-12-13.md) for updated media columns and audio mappings.

## Written content: edit only in Sheets

The live Main Table inspected on November 2, 2026 already contains `Description`, `English Transcription`, and `Tamil Transcription`. No Sheet structure change is required for reading:

| Exact header          | Website field        | Reading section       |
| --------------------- | -------------------- | --------------------- |
| Description           | description          | English Summary       |
| English Transcription | englishTranscription | English Transcription |
| Tamil Transcription   | tamilTranscription   | Tamil Transcription   |

Each nonblank source value is retained verbatim, including paragraph breaks and Tamil Unicode. Empty or whitespace-only cells are absent. The app never copies transcriptions into Description, migrates cell contents, generates text, or writes to the Sheet. Move any legacy full English transcriptions out of Description yourself when convenient; until then, their exact Description text appears under English Summary.

A row with any one written field appears once in `/read-reflect`. If all three become empty it disappears and its reading URL returns 404, while its original listening page remains. Playback pages show links to available written sections, rather than the complete Description. Collections reuse these same reading URLs and maintain their editorial order. All content refreshes through the same cached library snapshot.

## Publication dates

Date search, including its controls, notices, comparison and validation logic, was removed at the owner's request on November 22, 2026. Advanced Search retains inclusive/open EnPani number ranges, combined with text/category/subcategory filters. Old date parameters on saved URLs are ignored. No publication-date column or Google Sheet change is required. The underlying optional `publishedAt` domain field remains intact for existing metadata compatibility.

## Access and future private mode

The public link supplied for this deployment is sufficient. Anyone who can access that link can view the source Sheet, so do not place confidential material in either queried tab. If Enpani later needs a private Sheet, add a separate server-only service-account adapter and share the Sheet only with that account; never place credentials in browser code.
