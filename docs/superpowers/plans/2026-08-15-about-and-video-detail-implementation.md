# About Page and Video Detail Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish the supplied About EnPani content, remove the duplicate video-detail divider, and slightly reduce only audio-detail title sizing.

**Architecture:** Add an App Router server page at `/about` and expose it through the existing client-side shared header. Keep supplied prose in the route component without adding facts. Refine the existing semantic YouTube section using its existing variant CSS class, preserving iframe behavior while isolating title sizing to the audio-detail page.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, CSS, Vitest/React Testing Library, Playwright.

## Global Constraints

- Preserve the user-supplied About text exactly, including `EnPani`, em dashes, apostrophes, and `Practise`.
- Do not add public facts, dates, imagery, or source data that were not supplied.
- Keep the About page server-rendered; browser-only navigation state stays in `SiteHeader`.
- Keep the audio-facts bottom divider as the only divider before an embedded video.
- Apply the smaller display scale only to `.audio-detail-copy .catalogue-title`.
- Run lint, typecheck, Vitest, Playwright, and a production build before pushing.

---

## File structure

- Create: `app/about/page.tsx` — server-rendered About route and supplied prose.
- Modify: `components/layout/site-header.tsx` — `/about` links and active state in desktop/mobile navigation.
- Modify: `components/audio/youtube-embeds.tsx` — preserve the semantic video-section variant class.
- Modify: `app/globals.css` — About editorial prose, video-section divider override, and detail-title scale.
- Modify: `tests/components/site-header.test.tsx` — About route link expectation.
- Modify: `tests/e2e/library.spec.ts` — About route content and video-detail divider/style expectations.
- Modify: `docs/ARCHITECTURE.md`, `docs/UI_DESIGN.md`, `docs/TESTING.md` — public route and visual/test behavior.

### Task 1: Publish the About route and navigation

**Files:**

- Create: `app/about/page.tsx`
- Modify: `components/layout/site-header.tsx`
- Modify: `tests/components/site-header.test.tsx`
- Modify: `tests/e2e/library.spec.ts`

**Interfaces:**

- Consumes: Next `Metadata`, `Link`, and existing `SiteHeader` pathname state.
- Produces: public `/about` route with an `h1` named `About EnPani` and working `About` navigation links.

- [ ] **Step 1: Write the failing route and navigation tests**

```tsx
expect(screen.getAllByRole("link", { name: "About" })[0]).toHaveAttribute(
  "href",
  "/about",
);
```

```ts
await page.goto("/about");
await expect(
  page.getByRole("heading", { name: "About EnPani", level: 1 }),
).toBeVisible();
await expect(page.getByText("Discover. Reflect. Practise.")).toBeVisible();
```

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npm run test -- tests/components/site-header.test.tsx`

Expected: FAIL because About remains a disabled button rather than a link.

- [ ] **Step 3: Implement the minimum route and navigation changes**

```tsx
// app/about/page.tsx
export default function AboutPage() {
  return (
    <main id="main-content" className="about-page catalogue-page">
      <header className="catalogue-hero">
        <p className="eyebrow">About the library</p>
        <h1 className="catalogue-title">About EnPani</h1>
      </header>
      <article className="about-prose">{/* supplied paragraphs */}</article>
    </main>
  );
}
```

```tsx
// SiteHeader desktop and mobile navigation
<Link className="nav-link" href="/about" aria-current={isAbout ? "page" : undefined}>
  About
</Link>
```

- [ ] **Step 4: Run the focused test to verify it passes**

Run: `npm run test -- tests/components/site-header.test.tsx`

Expected: PASS with About rendered as a route link and removed from disabled navigation.

- [ ] **Step 5: Commit the independently testable route**

Run: `git add app/about/page.tsx components/layout/site-header.tsx tests/components/site-header.test.tsx tests/e2e/library.spec.ts && git commit -m "Add EnPani About page"`

### Task 2: Remove the duplicate video divider and isolate record-title scale

**Files:**

- Modify: `components/audio/youtube-embeds.tsx`
- Modify: `app/globals.css`
- Modify: `tests/e2e/library.spec.ts`

**Interfaces:**

- Consumes: `YouTubeEmbeds` semantic section and shared `.audio-detail-section` style.
- Produces: `.audio-video-section` with no added top border/padding and an audio-detail-only title scale.

- [ ] **Step 1: Write the failing browser regression assertion**

```ts
await page.goto("/audio/include-god-in-the-game-");
await expect(page.locator(".audio-video-section")).toHaveCSS(
  "border-top-width",
  "0px",
);
```

- [ ] **Step 2: Run the focused browser test to verify it fails**

Run: `npm run test:e2e -- --project=mobile-chrome --grep "video detail"`

Expected: FAIL because the shared audio-detail-section border is still applied.

- [ ] **Step 3: Implement the minimum visual refinements**

```css
.audio-video-section {
  margin-top: 1.5rem;
  border-top: 0;
  padding-top: 0;
}

.audio-detail-copy .catalogue-title {
  font-size: clamp(2.65rem, 4.4vw, 4.2rem);
}
```

- [ ] **Step 4: Run the focused browser test to verify it passes**

Run: `npm run test:e2e -- --project=mobile-chrome --grep "video detail"`

Expected: PASS with one fact-divider, no duplicate video divider, and a reduced detail-title scale.

- [ ] **Step 5: Commit the independently testable visual refinement**

Run: `git add components/audio/youtube-embeds.tsx app/globals.css tests/e2e/library.spec.ts && git commit -m "Refine Enpani video detail layout"`

### Task 3: Document and fully verify the release

**Files:**

- Modify: `docs/ARCHITECTURE.md`
- Modify: `docs/UI_DESIGN.md`
- Modify: `docs/TESTING.md`

**Interfaces:**

- Consumes: completed `/about` route and video-detail CSS behavior.
- Produces: accurate developer documentation and fresh quality-gate evidence.

- [ ] **Step 1: Update documentation**

```markdown
`/about` is a server-rendered public route containing the approved EnPani
library introduction. Its supplied prose is not derived from Sheet data.
```

```markdown
The video-detail layout intentionally uses the fact section's single divider;
the embedded-video section has no duplicate rule. Detail-record titles use an
isolated, slightly smaller display scale.
```

- [ ] **Step 2: Run all quality gates**

Run: `npm run lint && npm run typecheck && npm run test && npm run test:e2e && npm run build`

Expected: every command exits `0`; browser test output reports only intentional viewport skips.

- [ ] **Step 3: Review the change set**

Run: `git diff --check && git status --short`

Expected: no whitespace errors; only files listed in this plan are changed.

- [ ] **Step 4: Commit documentation and push all commits**

Run: `git add docs/ARCHITECTURE.md docs/UI_DESIGN.md docs/TESTING.md && git commit -m "Document About page and video detail behavior" && git push origin main`

## Plan self-review

- Spec coverage: Task 1 covers the About content and both navigation layouts; Task 2 covers the duplicate-divider and isolated-title-scale changes; Task 3 covers documentation and verification.
- Placeholder scan: no TODO/TBD entries or unspecified implementation steps remain.
- Type consistency: `isAbout` is local `SiteHeader` pathname state, `/about` is a normal App Router route, and existing `YouTubeEmbeds` remains a server component.
