# Deployment

The target host is Vercel. The application deploys code, validated catalogue metadata, and small artwork references only. It never stores or proxies large audio files.

## Current live-data mode

The public Google Sheet remains authoritative. Both tabs are imported from one workbook export, validated and cached as a compressed server-only snapshot for five minutes. Local CSV is not served in production. No Google credentials or Sheet changes are required. The December 15 review release removes website Private Preview and Sync Now, independent of Vercel Preview deployments. See the [current multimedia guide](MULTIMEDIA_2026-12-15.md) and the [sync report](SYNC_AND_NAVIGATION_2026-12-06.md) for the accepted cross-instance limitation.

## Production checklist

1. Add the production domain in Vercel and set `NEXT_PUBLIC_SITE_URL` to its root HTTPS origin, for example `https://your-approved-domain.example`. Do not include a path or trailing preview URL.
2. Optionally add `REVALIDATION_SECRET` from `.env.example` to Production. It enables protected invalidation; edits normally appear after the five-minute interval under active traffic, plus export time. Upstream failures delay this; the first stale request need not return new data.
3. Keep the supplied Main Table and Group Headings tabs publicly readable and preserve their current field structure. Do not put confidential material in either tab.
4. Add a unique immutable `Record ID` to every titled Main Table row before a future identity migration. `EnPani #` remains public display data but is not identity because the current Sheet has a duplicate `288`.
5. Configure any future approved remote image host before rendering remote artwork. Direct audio and YouTube URLs remain external references and are not uploaded to Vercel.
6. Deploy a preview first, then run lint, type checking, unit tests, browser tests, and a production build. Confirm preview pages retain `noindex` until the real canonical origin is configured.
7. After a confirmed urgent Sheet update, send `POST /api/revalidate` with `Authorization: Bearer <REVALIDATION_SECRET>`. Do not put the secret in a URL, browser client, or Sheet cell.

## Caching and limits

The catalogue is server-cached for five minutes and can be invalidated on demand. Compression keeps the current cache entry around 655 KB; an oversize entry is rejected before replacing good data. Browsers receive page-specific records and navigation metadata, never raw rows/editorial fields. A status check per active visible browser per minute detects updates; this is not a cron job. Audio remains external. Monitor Vercel function/transfer usage as traffic grows: arbitrary traffic cannot be guaranteed to fit free-tier quotas. The sitemap remains below 50,000 URLs at the planned 5,000+ record scale.

## Security headers

The application sends `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and a restrictive `Permissions-Policy`. A Content Security Policy is intentionally deferred until the approved audio, video, and artwork host allowlists are known; guessing a policy now could break approved external media.
