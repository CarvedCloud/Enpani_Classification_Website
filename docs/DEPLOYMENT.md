# Deployment

The target host is Vercel. The application deploys code, validated catalogue metadata, and small artwork references only. It never stores or proxies large audio files.

## Current live-data mode

The supplied public Google Sheet is the active catalogue source. The server reads `Main Table` and `Group Headings` directly and caches the validated public projection for 15 minutes. The local CSV is no longer served in production. The current public Sheet link is sufficient; no Google credential is required or stored in Vercel.

## Production checklist

1. Add the production domain in Vercel and set `NEXT_PUBLIC_SITE_URL` to its root HTTPS origin, for example `https://your-approved-domain.example`. Do not include a path or trailing preview URL.
2. Optionally add `REVALIDATION_SECRET` from `.env.example` to the Production environment. It enables immediate protected refreshes; ordinary Sheet edits appear automatically within 15 minutes.
3. Keep the supplied Main Table and Group Headings tabs publicly readable and preserve their current field structure. Do not put confidential material in either tab.
4. Add a unique immutable `Record ID` to every titled Main Table row before a future identity migration. `EnPani #` remains public display data but is not identity because the current Sheet has a duplicate `288`.
5. Configure any future approved remote image host before rendering remote artwork. Direct audio and YouTube URLs remain external references and are not uploaded to Vercel.
6. Deploy a preview first, then run lint, type checking, unit tests, browser tests, and a production build. Confirm preview pages retain `noindex` until the real canonical origin is configured.
7. After a confirmed urgent Sheet update, send `POST /api/revalidate` with `Authorization: Bearer <REVALIDATION_SECRET>`. Do not put the secret in a URL, browser client, or Sheet cell.

## Caching and limits

The live catalogue is server-cached for 15 minutes and can be invalidated on demand. The browser receives only page-specific public records, not raw Sheet rows or editorial fields. A single generated sitemap remains well below the standard 50,000 URL limit at the planned 5,000+ audio scale.

## Security headers

The application sends `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and a restrictive `Permissions-Policy`. A Content Security Policy is intentionally deferred until the approved audio, video, and artwork host allowlists are known; guessing a policy now could break approved external media.
