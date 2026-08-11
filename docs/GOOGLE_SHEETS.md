# Live Google Sheets integration

The deployed catalogue reads the supplied public Enpani spreadsheet server-side. No Google API key, service account, or browser credential is required. The spreadsheet ID and exact tab names are intentionally kept in `lib/data/google/public-enpani-sheet.ts`; a visitor never receives the raw spreadsheet response or internal fields.

## Current tabs and fields

`Main Table` is the per-audio source. Its current first blank-headed column is intentionally mapped as `EnPani #`; the number is displayed wherever the source supplies it. It is not yet a valid immutable identity because the current Sheet includes a duplicate `288` and a blank number row; internal route identity therefore uses the source-row migration bridge until a separately supplied immutable Record ID is added. The mapper reads:

```text
EnPani # | Title | Translated | Main Category | Subcategory | Audio link | Video link
Collection Name | Collection Part | Collection Part Order
Question | Tags | Description
```

`Audio link` maps to a native-player `direct-audio` source and `Video link` maps to a YouTube source. The mapper also accepts the existing `Video Link`, `Direct Audio URL`, and `YouTube URL` variants. Blank source cells remain blank.

`Group Headings` is editorial configuration, not an audio table. It provides:

- the source order for Main Category and each category’s Subcategories;
- explicit Collection Name and Collection Parts; and
- Featured Audios: Enpani Numbers, titles, and YouTube links.

Collection audios are included only where a Main Table row exactly names a supplied collection and collection part. The app does not infer a collection from taxonomy labels. Collection-part audio order follows `Collection Part Order` exactly when it is supplied.

## Refresh and reliability

The server validates and caches the complete public library for 15 minutes under the `enpani-live-library` tag. Thus changes are picked up automatically without a deployment. To refresh immediately, set `REVALIDATION_SECRET` in Vercel and call:

```text
POST /api/revalidate
Authorization: Bearer <REVALIDATION_SECRET>
```

The endpoint only invalidates cache; it never returns sheet data or secrets. If the public sheet becomes inaccessible or breaks a required mapping, the request fails instead of silently replacing content with stale local CSV data.

## Access and future private mode

The public link supplied for this deployment is sufficient. Anyone who can access that link can view the source Sheet, so do not place confidential material in either queried tab. If Enpani later needs a private Sheet, add a separate server-only service-account adapter and share the Sheet only with that account; never place credentials in browser code.
