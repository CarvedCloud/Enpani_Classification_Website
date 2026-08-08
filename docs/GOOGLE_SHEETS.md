# Google Sheets integration

Phase 7 implements a server-only read adapter for the Main Table. It is inactive until every required environment variable is set. Until then, the deployed application intentionally uses the supplied local CSV as its static catalogue source.

## Security

The Google Sheet is read through server-only code using a read-only service account and the `spreadsheets.readonly` scope. No credentials are exposed to the browser or committed to the repository. Share the specific spreadsheet with the service-account email as a Viewer; do not make the Sheet public.

Set these server-only Vercel variables:

- `GOOGLE_SHEET_ID` — spreadsheet ID, not a public URL.
- `GOOGLE_SHEET_MAIN_TABLE` — exact sheet-tab name, for example `Main Table`.
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` — the read-only service account.
- `GOOGLE_PRIVATE_KEY` — private key, with literal newlines represented as `\n` in Vercel.
- `REVALIDATION_SECRET` — a separate high-entropy secret for content refreshes.

If none of the Google variables are configured, the app uses the supplied CSV. If any are configured but one is missing, startup fails deliberately instead of falling back to stale local data.

## Mapping

`lib/data/mappers/main-table.ts` is the sole mapping boundary for the Main Table. It maps field names such as `Title`, `Main Category`, and `Sub Group`; it does not spread column letters across the application.

The Sheet must add an immutable, unique `Record ID` header before the live adapter is enabled. Every titled row requires a value. The live import rejects missing and duplicate IDs.

`lib/data/mappers/main-table.ts` is the only mapping boundary. In addition to the source classification headers, it recognizes these optional enrichment headers:

```text
Direct Audio URL | YouTube URL | Speaker | Language | Duration Seconds
Description | Artwork URL | Scripture | Occasion
```

`Direct Audio URL` becomes a `direct-audio` source for the native player; `YouTube URL` becomes a `youtube` external source. Neither is derived from a title, and both may be present on one record. Blank enrichment cells remain blank.

The static CSV mode has one temporary, user-approved shared YouTube placeholder for all records because the CSV contains no source URLs. It exists only in the local importer, is visibly labelled as temporary, and is not part of the live Google Sheet mapping. Once the Sheet is activated, blank source cells remain blank until actual approved URLs are entered.

## Reliability

The live repository validates before serving data and caches the public-safe catalogue for one hour under the `enpani-catalogue` tag. A request to `POST /api/revalidate` with `Authorization: Bearer <REVALIDATION_SECRET>` marks the catalogue stale and invalidates relevant library routes. Call it only after a confirmed Sheet update; do not place the secret in a browser, URL, or Sheet cell.

If the API, permissions, headers, or data are invalid, the request fails rather than returning a partial or silently altered catalogue. Vercel keeps the most recently cached result available during normal stale-while-revalidate refreshes.
