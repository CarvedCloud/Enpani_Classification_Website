# ENPANI AUDIO LIBRARY — FINAL CODEX MASTER PROMPT

You are building **Enpani**, a production-quality digital spiritual/devotional audio library.

IMPORTANT: This prompt supersedes any earlier Enpani handoff prompt.

Before coding, read every file in this handoff package, especially:
- `11_CLASSIFICATION_INSPECTION.md`
- `02_PROJECT_CONTEXT.md`
- `03_DATA_SCHEMA.md`
- `04_UI_DESIGN_SPEC.md`
- `05_ARCHITECTURE.md`
- `06_TEST_PLAN.md`
- `07_CONTENT_AND_COLLECTION_GUIDE.md`
- `08_GOOGLE_SHEETS.md`
- `09_CODEX_WORKFLOW.md`
- `enpani_ui_reference.png`
- `10_sample_audio_data.json`

## 1. What Enpani is

Enpani is a large, carefully classified spiritual audio library. The catalogue currently contains approximately 3,900 records and should be designed for 5,000+ audios and future growth.

It is NOT merely a podcast directory.

The experience should feel like a:
**beautiful, calm, premium digital spiritual library** where users can discover, search, listen, learn and explore connected ideas.

## 2. CRITICAL CLASSIFICATION DISCOVERY

The supplied classification CSV revealed that the data contains MORE structure than the earlier handoff assumed.

There are two existing classification systems:

### Primary per-audio classification
- `Main Category`
- `Subcategory`

These should be the principal public browsing taxonomy for the first version.

There are currently about 31 distinct Main Category values and 329 distinct Subcategory values in the supplied 3,908-row export.

Examples of current Main Categories include:
- Bhagawan
- Festivals
- Divya Desams
- Utsavams
- Azhwars
- Acharyas
- Scriptures
- Sanatana Dharma
- Yatra
- Vedic Wisdom & Sciences
- Spiritual Growth
- Dharmic Living
- Dharmic Guidance
- Understanding Dharma
- Dharma Q & A
- Personal Excellence
- Good Practices
- Our Duties
- Kainkaryam/Service
- Getting Started
- Special Messages
- Treasures of Wisdom
- Why? Why? Why?
- Core Concepts
- Spirituality Made Simple
- Sacred Practices
- Guru Sishya Tradition
- Temple & Devotion
- Bharath

Use the exact source values. Do NOT replace them with an older list from memory.

### Secondary existing classification
- `Main Group`
- `Sub Group`

This is also real existing metadata in the source file. Preserve it in the data model.

Do NOT assume `Main Group/Sub Group` is the same as `Main Category/Subcategory`.

For the first version, do not make Main Group the main navigation unless explicitly requested later. It may be used for search, secondary filters, migration or future navigation.

### Other existing metadata
The source also contains:
- Title
- Translated
- Question
- Tags
- Comments
- Volunteer Name
- Checked by

Preserve useful data through the import layer. Decide carefully what is public-facing versus editorial/internal.

### Spreadsheet helper/configuration data
The right side of the source export also contains helper/configuration columns such as:
- Main Categories
- ordering numbers
- Main Group Heading
- Subgroup1

Do NOT treat these as per-audio metadata. They are configuration/helper lists.

## 3. DATA INTEGRITY RULE

Never silently "clean up" or rewrite source classification values.

For example, if the source contains spelling variants or capitalization variants, preserve the original source value unless an explicit normalization/migration rule is approved.

Unicode must be preserved exactly, including Tamil, Sanskrit and other languages.

The importer may trim accidental surrounding whitespace and convert empty cells to undefined, but must not silently rewrite meaningful content.

## 4. GOOGLE SHEET ARCHITECTURE

The current working spreadsheet has the classification data in a Google Sheet.

Do not scatter spreadsheet column letters throughout the application.

Create one adapter/mapping layer.

The CSV export confirms these per-audio fields:
- Title
- Translated
- Main Category
- Subcategory
- Main Group
- Sub Group
- Question
- Tags
- Comments
- Volunteer Name
- Checked by

Earlier spreadsheet context indicated:
- `Main Table` → Main Category in column D
- `Main Table` → Subcategory 1 in column E
- `Group Heading` → Main Category source begins around B4
- additional category/subcategory helper columns exist

Treat the CSV as the authoritative inspected snapshot for field semantics, while keeping the Google Sheet adapter configurable.

The website should eventually be able to read the live Google Sheet without changing UI code.

Keep credentials server-side only.

## 5. COLLECTIONS ARE DIFFERENT FROM CATEGORIES

This distinction is essential.

### Categories answer:
"What is this audio about?"

Example:
`Festivals → Pongal`

### Collections answer:
"What group of ideas should I explore as a meaningful journey?"

Example:

**The Art of a Beautiful Family**

Parts:
1. The Purpose of Marriage
2. Mutual Understanding
3. Bringing Up Children
4. Family in the Real Sense
5. The Sattva Way
6. Sattva Guna + Krishna = Success!!

An audio can have:
- Main Category
- Subcategory
- Main Group
- Sub Group
AND also belong to a Collection/Collection Part.

Do not force Collections into the taxonomy.

## 6. COLLECTION DATA MODEL

Use separate fields/entities:

`Collection Name`
`Collection Part`
`Collection Order`

Recommended model:

```ts
type Collection = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  coverImageUrl?: string;
  sortOrder?: number;
  parts: CollectionPart[];
};

type CollectionPart = {
  id: string;
  collectionId: string;
  name: string;
  description?: string;
  sortOrder: number;
  audioIds: string[];
};
```

## 7. AUDIO DATA MODEL

Use a normalized model similar to:

```ts
type Audio = {
  id: string;
  sourceRow?: number;
  title: string;
  translatedTitle?: string;
  slug: string;

  mainCategory?: string;
  subcategory?: string;

  mainGroup?: string;
  subGroup?: string;

  question?: string;
  tags?: string[];
  comments?: string;

  volunteerName?: string;
  checkedBy?: string;

  collectionName?: string;
  collectionPart?: string;
  collectionOrder?: number;

  speaker?: string;
  language?: string;
  durationSeconds?: number;
  description?: string;

  audioUrl: string;
  thumbnailUrl?: string;

  publishedAt?: string;
  createdAt?: string;

  featured?: boolean;
  isNew?: boolean;

  scripture?: string;
  occasion?: string;
  sortOrder?: number;
};
```

Do not invent speaker, duration, audio URLs or other facts when unavailable.

## 8. VISUAL DESIGN

Read and inspect `enpani_ui_reference.png`.

Recreate its visual language as a real responsive application.

Do not simply reproduce it as a static screenshot.

### Design language
- warm ivory/cream background
- deep maroon/burgundy primary colour
- antique gold accents
- elegant serif headings
- clean modern sans-serif body text
- refined rounded cards
- subtle shadows
- generous whitespace
- premium devotional/editorial feel
- tasteful imagery
- restrained animation

Avoid:
- generic SaaS dashboard appearance
- excessive gradients
- clutter
- Spotify imitation
- overly dark music-player styling

## 9. HOMEPAGE

### Header
Desktop:
- Enpani logo/brand
- small AUDIO LIBRARY subtitle
- tagline such as "Listen • Learn • Reflect • Live Dharma"
- Home
- Categories
- Collections
- New Arrivals
- About
- Search
- optional My Library

Mobile:
- brand
- search
- menu

### Hero
Use the reference image's broad two-column editorial hero.

Suggested text:

"3000+ Divine Audios
To Inspire Your
Life Journey"

Supporting:
"Explore discourses, stories, stotrams, bhajans and timeless wisdom from our rich Sanatana Dharma."

Large search field:
"Search by topic, title, speaker, scripture..."

Popular search chips:
Bhagavad Gita
Vishnu Sahasranamam
Ramayanam
Azhwars

Right side:
- devotional/temple image
- use configurable placeholder artwork until approved production images are supplied

### Category shortcuts
Show elegant cards for selected major categories, plus View All.

### Featured Audios
Cards with:
- artwork
- play button
- title
- speaker
- duration

### Recently Added
Compact rows.

### Closing mission/statistics area
Values must be configurable and must not be presented as verified facts unless supplied.

Suggested message:
"May these divine audios inspire us to know, love and live Dharma."

## 10. CATEGORY EXPERIENCE

Routes:
- `/categories`
- `/categories/[categorySlug]`

Primary hierarchy:
**Main Category → Subcategory → Audios**

Do not assume every category has the same number of subcategories.

Category page:
- breadcrumbs
- title
- description if available
- subcategory navigation
- filters
- audio list/cards

Examples should come from the actual dataset rather than invented data.

## 11. SEARCH

Search across:
- Title
- Translated title
- Main Category
- Subcategory
- Main Group
- Sub Group
- Question
- Tags
- Collection
- Collection Part
- speaker
- scripture
- occasion
- description

Unicode-safe, case-insensitive, whitespace-normalized.

Route:
`/search?q=...`

Support filters where data exists:
- Main Category
- Subcategory
- Collection
- Main Group
- Sub Group
- Speaker
- Language
- Duration
- Occasion
- Scripture
- Featured/New

Sorting:
- Latest
- Oldest
- A–Z
- Popular only when real popularity data exists

## 12. COLLECTION EXPERIENCE

Routes:
- `/collections`
- `/collections/[collectionSlug]`

Collection page:
- beautiful cover
- title
- introduction
- part count
- ordered Collection Parts
- audios within each part
- play/explore actions

Make the idea of a "journey" visually obvious.

## 13. AUDIO PLAYER

Implement a proper HTML5 audio player.

Features:
- play/pause
- progress/seek
- current time/duration
- previous/next within context
- volume
- playback speed
- loading/error states
- no autoplay

Desktop:
- sticky bottom player

Mobile:
- compact sticky player
- expandable full player

When a user starts an audio from a collection/category/search result, preserve the surrounding playlist context for next/previous.

Do not download or host audio files on Vercel.

Each audio should reference an external `audioUrl`.

## 14. AUDIO DETAIL

Route:
`/audio/[slug]`

Show:
- artwork
- title
- translated title when appropriate
- speaker
- player
- breadcrumbs
- Main Category/Subcategory
- Collection/Part when applicable
- description
- tags
- related audios
- More from this collection

Add proper SEO metadata.

## 15. PERFORMANCE

The catalogue is already about 3,900 rows.

Design for 5,000+.

Requirements:
- do not fetch the full Google Sheet repeatedly
- cache/revalidate catalogue reads
- lazy-load artwork
- do not load audio until play
- avoid duplicate requests
- paginate/virtualize where appropriate
- keep homepage fast

The app must be suitable for Vercel's free tier.

## 16. ACCESSIBILITY

Target WCAG 2.2 AA.

Include:
- semantic HTML
- keyboard navigation
- visible focus
- accessible icon buttons
- meaningful alt text
- good contrast
- reduced-motion support
- accessible audio controls

## 17. SEO

Implement:
- metadata per route
- per-audio title/description
- canonical URLs
- Open Graph
- sitemap
- robots.txt
- semantic headings

## 18. ARCHITECTURE

Recommended:
- Next.js App Router
- TypeScript
- Tailwind CSS
- Zod
- Vitest
- React Testing Library
- Playwright
- ESLint/formatter
- Vercel

Suggested structure:

```text
app/
components/
lib/
  data/
    repositories/
    google-sheets/
    local/
    mappers/
  search/
  taxonomy/
  collections/
  config/
types/
tests/
docs/
```

Use Server Components by default.

Use Client Components only for interactive functionality such as the player, search controls and menus.

Repository abstraction:

```ts
interface AudioRepository {
  getAll(): Promise<Audio[]>;
  getById(id: string): Promise<Audio | null>;
  getBySlug(slug: string): Promise<Audio | null>;
  search(query: SearchQuery): Promise<Audio[]>;
}
```

Implement:
1. local fixture repository
2. Google Sheets repository

This allows development without requiring the live Google Sheet immediately.

## 19. TESTING

Testing is part of development, not a final step.

Unit tests:
- spreadsheet mapping
- validation
- stable ID generation
- slug generation
- Unicode preservation
- duration parsing
- URL validation
- search
- category filtering
- collection ordering

Component tests:
- SearchBox
- CategoryCard
- AudioCard
- AudioList
- CollectionCard
- CollectionPart
- FilterPanel
- AudioPlayer
- Breadcrumbs
- EmptyState

E2E:
1. Home → search → audio → play
2. Categories → Festivals → appropriate subcategory → audio → play
3. Collections → The Art of a Beautiful Family → part → audio
4. Search → filter → audio
5. Mobile menu → search → audio → play

Also test:
- no results
- unavailable audio
- missing artwork
- Google Sheet failure
- long titles
- Tamil titles
- slow network
- 5,000+ fixture
- keyboard accessibility

Every bug fix should add a regression test.

## 20. DOCUMENTATION

Maintain:
- README.md
- docs/ARCHITECTURE.md
- docs/DATA_MODEL.md
- docs/GOOGLE_SHEETS.md
- docs/UI_DESIGN.md
- docs/TESTING.md
- docs/DEPLOYMENT.md
- docs/CONTENT_GUIDE.md

Update documentation whenever behavior or architecture changes.

## 21. DEVELOPMENT PROCESS

Before writing implementation code:
1. Read the entire handoff kit.
2. Inspect the UI reference.
3. Inspect the sample classification data.
4. Produce a concise implementation plan.
5. Identify assumptions.
6. Identify any questions that genuinely block implementation.
7. Wait for approval.

Then build in phases:
1. Foundation/tooling/tests/docs
2. Visual shell
3. Classification/category browsing
4. Search/filtering
5. Collections
6. Audio player/detail pages
7. Google Sheets integration
8. Accessibility/SEO/performance
9. Deployment verification

After each phase:
- run tests
- typecheck
- lint
- production build
- update documentation
- report what changed

Do not perform a giant one-shot rewrite.

## 22. MOST IMPORTANT PRINCIPLES

- Treat the supplied CSV as real source data, not fictional sample content.
- Preserve the existing classification systems.
- Do not silently merge Main Category/Subcategory with Main Group/Sub Group.
- Do not hard-code taxonomy into UI components.
- Do not invent factual content.
- Preserve Tamil/Sanskrit/Unicode.
- Keep Collections separate from taxonomy.
- Keep audio files external.
- Keep Google credentials server-side.
- Build for 5,000+ audios.
- Maintain tests and documentation throughout.

Start by reading all files in this package and the UI reference, then return ONLY:
1. your understanding of the data model,
2. your proposed architecture,
3. your phased implementation plan,
4. any genuinely blocking questions.

Do not code yet.
