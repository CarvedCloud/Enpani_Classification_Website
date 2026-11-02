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

Collection audios are included only where a Main Table row exactly names a supplied collection and collection part. The app does not infer a collection from taxonomy labels. Collection-part audio order follows `Collection Part Order` exactly when it is supplied.

## Refresh and reliability

The server validates and caches the complete public library for 15 minutes under the `enpani-live-library` tag. Changes are picked up without a deployment or manual import. Revalidation is triggered by requests, not a scheduled job: after the 15-minute cache expires, the next request can receive the previous snapshot while the fresh snapshot loads in the background. A subsequent request receives the refreshed data. With no visitors, no refresh runs; with an upstream failure, refresh can be delayed. Reload an already-open page to retrieve current content.

To trigger revalidation before the normal interval, set `REVALIDATION_SECRET` in Vercel and call:

```text
POST /api/revalidate
Authorization: Bearer <REVALIDATION_SECRET>
```

The endpoint marks the cache stale (`revalidateTag` with the `max` profile) and invalidates routes, including Read & Reflect. It does not synchronously fetch new data; the next request starts refresh. It never returns sheet data or secrets. If the public sheet becomes inaccessible or breaks a required mapping, there is no silent fallback to local CSV data. A previous valid cached snapshot may remain available during failed background regeneration; a cold-cache fetch fails visibly.

## Written content: edit only in Sheets

The live Main Table inspected on November 2, 2026 already contains `Description`, `English Transcription`, and `Tamil Transcription`. No Sheet structure change is required for reading:

| Exact header | Website field | Reading section |
| --- | --- | --- |
| Description | description | English Summary |
| English Transcription | englishTranscription | English Transcription |
| Tamil Transcription | tamilTranscription | Tamil Transcription |

Each nonblank source value is retained verbatim, including paragraph breaks and Tamil Unicode. Empty or whitespace-only cells are absent. The app never copies transcriptions into Description, migrates cell contents, generates text, or writes to the Sheet. Move any legacy full English transcriptions out of Description yourself when convenient; until then, their exact Description text appears under English Summary.

A row with any one written field appears once in `/read-reflect`. If all three become empty it disappears and its reading URL returns 404, while its original listening page remains. Playback pages show links to available written sections, rather than the complete Description. Collections reuse these same reading URLs and maintain their editorial order. All content refreshes through the same cached library snapshot.

## Publication dates

There is **no publication-date column** in the inspected live Main Table. No other field is substituted. Advanced Search displays disabled date inputs with an explanation. EnPani number ranges work now. The date-comparison engine is implemented and tested against strict `YYYY-MM-DD` calendar-day fixtures, with inclusive/open boundaries and missing-date exclusion only when filtering by date.

Before enabling live date filters, confirm the original publication-date source, exact header and format with the owner. A recommended format, subject to approval, is `Publication Date` with `YYYY-MM-DD`. The application does not currently map that proposed header, create it, or modify Sheet structure. Then add the confirmed mapping to `publishedAt` and test actual source values. Import time, row order, audio-host URL dates and collection order are not publication dates.

## Access and future private mode

The public link supplied for this deployment is sufficient. Anyone who can access that link can view the source Sheet, so do not place confidential material in either queried tab. If Enpani later needs a private Sheet, add a separate server-only service-account adapter and share the Sheet only with that account; never place credentials in browser code.
