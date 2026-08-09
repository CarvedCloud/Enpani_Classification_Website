# Enpani Audio Library

Enpani is a calm, premium digital spiritual audio library. This repository is being built incrementally from the supplied Enpani handoff package.

## Current phase

Phase 8 is complete in source: the application now has production-safe metadata, robots, sitemap, manifest, security headers, resilient not-found/error states, browser journeys, and automated accessibility checks. Crawling and canonical URLs remain deliberately disabled until the real `NEXT_PUBLIC_SITE_URL` is configured; no public Enpani domain has been invented.

The current deployment mode is static: the supplied local CSV is the active catalogue source. Per user instruction, every local record currently exposes one clearly labelled temporary YouTube placeholder source. It is not an Enpani audio source and will be replaced by approved per-record enrichment when the live Google Sheets adapter is enabled.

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

- The supplied CSV is the authoritative classification snapshot.
- Main Category/Subcategory and Main Group/Sub Group remain separate.
- Collections are separate editorial journeys.
- Source values and Unicode are preserved; the importer only trims surrounding whitespace.
- Editorial fields never enter browser-delivered public records.
- Audio media is external. This repository never hosts large audio files.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/DATA_MODEL.md](docs/DATA_MODEL.md), and [docs/TESTING.md](docs/TESTING.md) for the Phase 1 contract.
