# Deployment

The target host is Vercel. The application deploys code, validated catalogue metadata, and small artwork references only. It never stores or proxies large audio files.

## Current static mode

The supplied CSV is the active catalogue source until the Google Sheet configuration is deliberately enabled. It is included as small catalogue metadata, not as audio media. The current local importer adds a clearly labelled, shared temporary YouTube placeholder to each audio at the user's request; it is not Enpani content and must be replaced by approved per-record source URLs before public launch.

## Production checklist

1. Add the production domain in Vercel and set `NEXT_PUBLIC_SITE_URL` to its root HTTPS origin, for example `https://your-approved-domain.example`. Do not include a path or trailing preview URL.
2. Add the Google variables and `REVALIDATION_SECRET` from `.env.example` to the Production environment only. The Google service account must have Viewer access to the specific Sheet; never upload service-account JSON.
3. Add a unique immutable `Record ID` value to every titled Main Table row before enabling live Sheets.
4. Enable the Google Sheets API in the service account's Google Cloud project and share only the intended spreadsheet with the service account.
5. Configure any future approved remote image host before rendering remote artwork. Direct audio and YouTube URLs remain external references and are not uploaded to Vercel.
6. Deploy a preview first, then run lint, type checking, unit tests, browser tests, and a production build. Confirm preview pages retain `noindex` until the real canonical origin is configured.
7. After a confirmed Sheet update, send `POST /api/revalidate` with `Authorization: Bearer <REVALIDATION_SECRET>`. Do not put the secret in a URL, browser client, or Sheet cell.

## Caching and limits

The live catalogue is server-cached for one hour and invalidated on demand. The browser receives only paginated public records, not the full Sheet or editorial fields. A single generated sitemap remains well below the standard 50,000 URL limit at the planned 5,000+ audio scale.

## Security headers

The application sends `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and a restrictive `Permissions-Policy`. A Content Security Policy is intentionally deferred until the approved audio, video, and artwork host allowlists are known; guessing a policy now could break approved external media.
