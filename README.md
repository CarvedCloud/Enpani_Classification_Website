# Enpani Audio Library

Enpani is a calm, premium digital spiritual audio library. This repository is being built incrementally from the supplied Enpani handoff package.

## Current phase

The application now has production-safe metadata, robots, sitemap, manifest, security headers, resilient not-found/error states, browser journeys, and automated accessibility checks. Crawling and canonical URLs remain deliberately disabled until the real `NEXT_PUBLIC_SITE_URL` is configured; no public Enpani domain has been invented.

The current catalogue is live: it reads both tabs from one lossless Google Sheet workbook export, server-side, with a 60-second request-triggered cache (normally 1–2 minutes to see edits under active traffic, plus export time). The live `Main Table` provides EnPani #, titles, taxonomy, Video Link, and explicit collection membership; `Group Headings` provides category/subcategory display order, collection parts, and featured YouTube entries. The supplied local CSV remains as an archived development fixture only. No Google credentials are needed or sent to a browser. See the [sync and navigation report](docs/SYNC_AND_NAVIGATION_2026-12-06.md), including the accepted cross-instance consistency limitation.

The homepage uses the user-supplied Krishna wallpaper and squirrel brand mark stored locally in `public/images`. They are project assets, not externally fetched media.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
```

## Principles

- The supplied live Google Sheet is the current published classification source.
- Main Category/Subcategory and Main Group/Sub Group remain separate.
- Collections are separate editorial journeys.
- Source values and Unicode are preserved; the importer only trims surrounding whitespace.
- Editorial fields never enter browser-delivered public records.
- Audio media is external. This repository never hosts large audio files.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/DATA_MODEL.md](docs/DATA_MODEL.md), and [docs/TESTING.md](docs/TESTING.md) for implementation details.
