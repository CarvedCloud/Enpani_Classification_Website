# Architecture

Next.js App Router + TypeScript + Tailwind + Zod + Vitest + React Testing Library + Playwright + Vercel.

Layers:
1. presentation
2. domain/types
3. repositories/data adapters
4. server-only infrastructure

Suggested folders:
app/
components/
lib/data/repositories/
lib/data/google-sheets/
lib/data/local/
lib/data/mappers/
lib/search/
lib/taxonomy/
lib/collections/
types/
tests/
docs/

Use Server Components by default.
Keep Google credentials server-only.
Cache/revalidate catalogue reads.
Never store large audio files in the Git repository or Vercel.
Do not hard-code spreadsheet columns in UI code.
