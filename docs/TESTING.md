# Testing

Quality gates are:

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Current unit coverage checks:

- exact Unicode preservation;
- preservation of source classification values apart from allowed surrounding-whitespace trimming;
- no invented audio sources for CSV rows;
- coexistence of direct and YouTube source records;
- immutable Record ID preference and source-row fallback;
- removal of editorial fields from public records;
- local repository lookup behavior.
- accessible mobile-menu state and disabled unbuilt navigation.
- quoted CSV parsing, exact Unicode preservation, and blank trailing-row exclusion;
- actual supplied CSV record/classification counts;
- no public leakage of source references or editorial metadata;
- preservation of spelling/case variants as separate taxonomy values;
- exact category filtering and safe catalogue pagination.
- Unicode, punctuation, whitespace, Tags, and Question search matching;
- exact-value filter behavior that keeps source variants separate;
- server-rendered GET search controls and result pagination.
- collection configuration validation, ordering, explicit audio resolution, and unresolved-reference reporting;
- an empty local collection repository until editorial mappings are supplied.
- direct-source selection, YouTube-source selection, and safe duration formatting;
- direct playback activation through the shared native player, and YouTube-only external behaviour without a playback control.
- Google Main Table header validation, immutable Record ID requirements, duplicate identity rejection, and source enrichment mapping;
- complete versus partial Google configuration, server-only private-key newline normalization, and revalidation-secret verification.
- public-site URL validation so canonical indexing cannot activate on an unknown domain;
- browser journeys for home search, category browsing, audio detail, current collection empty state, and mobile navigation;
- automated axe checks for serious and critical accessibility violations on representative public pages.

The current supplied CSV has no direct source URLs or collection mappings, so browser tests intentionally verify the honest source-pending and collection-pending states. When approved data arrives, add direct playback and collection-part journeys using that supplied data. Every defect receives a regression test.

Playwright uses `127.0.0.1` locally; that development-only origin is listed in Next's `allowedDevOrigins` so browser tests can load Next development assets. It does not affect deployed production origins.
