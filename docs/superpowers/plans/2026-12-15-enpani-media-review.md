# EnPani Multimedia and Publication Implementation Plan

> **For agentic workers:** Track verification at each stage. Deliver a development preview; do not promote or push to the production branch.

**Goal:** Make multimedia series, promotion and reference-specific discourse priority editable through the existing worksheet.

**Architecture:** Reuse the App Router, the atomic workbook snapshot and the persistent player. Extend row parsing and public projection before exposing the new placements. Preserve previously shared group/subgroup URLs.

**Tech Stack:** Next.js App Router, React, TypeScript, CSS, Vitest, and Playwright.

**Spec:** User-approved 15 December consolidated instructions. The user's clarification controls every individual media marker: AY is Media Description, and there is no Media Title column.

## Global Constraints

Do not edit the Google Sheet, add columns, change its permissions, or deploy to Production before review. Do not change the existing automatic sync interval. Use the supplied JPEG without implying it has transparency. No new dependencies.

## Stages

- [ ] Reproduce incorrect mobile portrait geometry in `tests/e2e/media-directory.spec.ts`. Make the shared viewer size the iframe itself in normal/maximised/fullscreen modes, keep its DOM identity while resizing, and adapt legacy cards. Verify image, portrait, landscape and close/pause behavior.
- [ ] Extend `lib/videos/{sheet-videos,sheet-media,media-references}.ts` with header aliases, separately parsed row markers and per-reference priority. Use literal input/output fixtures in `tests/unit/sheet-media.test.ts` for combinations, conflicts, commas and legacy compatibility.
- [ ] Extend the server-only public projection and related destination resolution; use public selectors for inherited NEW, featured card placement and overview membership. Update `components/videos`, Home, About and desktop/drawer navigation. Test exact URLs, grouping, primary-first ordering, unpublished exclusions and adjacent navigation.
- [ ] Remove Private Preview user-facing routes, auth, and manual sync; preserve unrelated authenticated revalidation and automatic last-good snapshots. Implement dependent category facets and a public success timestamp without diagnostics. Verify old preview endpoints no longer exist and text search still submits ordinary queries.
- [ ] Add the Home/About invitation and footer link, using the supplied decorative art. Document the current headings and no-sheet-change workflow. Run unit, lint, build and browser regressions, verify against read-only live data, and publish only a review deployment.
