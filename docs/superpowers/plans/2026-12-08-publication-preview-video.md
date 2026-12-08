# Enpani Publication, Preview and Video Implementation Plan

**Goal:** Add manual journey/video publication and authorized website preview.

**Architecture:** Keep one server-only workbook snapshot and project public
records before rendering. Private pages authenticate independently.

**Tech stack:** Existing Next.js, React, TypeScript, Vitest and Playwright.

**Spec:** [Publication, preview and video design](../specs/2026-12-08-publication-preview-video-design.md)

- [x] Add failing parser/projection tests; implement status precedence,
      stable collection identity, video parsing and related-link filtering in
      `lib/collections`, `lib/videos` and `lib/data/google`.
- [x] Add authentication tests; implement signed expiring sessions, same-origin
      POST, verification throttling, masked activation and read-only guarded routes.
- [x] Reuse journey detail rendering; implement status, video cards/modal,
      desktop/drawer navigation and public pages with the existing player and styles.
- [x] Run fixture HTTP/browser checks for publication, expiry, playback and
      responsive navigation; run unit tests, lint, types and production build.
- [ ] Document manual secret setup and limitations, review the diff, commit,
      push main and check deployment without editing the worksheet.
