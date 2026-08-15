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
- no invented audio sources for blank source cells;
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
- direct playback activation through the shared native player, and YouTube-only behaviour without an incorrect native playback control;
- persistent-player pause, stop-to-start, and close controls;
- final-source-row New Arrivals selection and reverse display ordering;
- privacy-enhanced YouTube embed URL conversion and a featured-audio journey from `View Enpani` to its embedded video;
- accessible Categories-menu opening, exact source-backed category routes, and hover/focus subcategory disclosure.
- public About navigation and the approved `Discover. Reflect. Practise.` route content;
- a video-detail layout with no duplicate divider and a reduced audio-detail title scale;
- public Main Table EnPani # identity, `Audio link`/`Video link` source enrichment (including existing header variants), and explicit collection-membership mapping;
- public Visualization-feed parsing, exact Unicode preservation, Group Headings category/subcategory ordering, collection parts, featured YouTube entries, and revalidation-secret verification.
- public-site URL validation so canonical indexing cannot activate on an unknown domain;
- browser journeys for home featured audio, search filters, category-menu hover/scroll behavior, audio detail without generic artwork, live New Arrivals, live collections, and mobile navigation/hero placement;
- automated axe checks for serious and critical accessibility violations on representative public pages.

The deployed browser journeys use the supplied public Sheet. The older local CSV remains a fixture for importer regression tests. Add a direct-playback journey only once the Sheet supplies an approved Direct Audio URL. Every defect receives a regression test.

Playwright uses `127.0.0.1` locally; that development-only origin is listed in Next's `allowedDevOrigins` so browser tests can load Next development assets. It does not affect deployed production origins.
