# Test Plan

Quality gates:
- lint
- typecheck
- unit/component tests
- E2E
- production build

Test data import, stable IDs, Unicode, search, Main Category/Subcategory, Main Group/Sub Group preservation, collections, player behavior and failure states.

E2E:
1. Home → search → audio → play
2. Categories → Festivals → subcategory → audio
3. Collections → family collection → part → audio
4. Search → filter → audio
5. Mobile navigation → search → audio → play

Use a 5,000+ generated fixture to check performance and rendering.
Every bug fix receives a regression test.
