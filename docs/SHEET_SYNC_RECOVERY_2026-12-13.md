# Phase 1 — Sheet sync recovery

Production reported its last successful snapshot at 12 December 2026,
5:03:41 PM IST. The public Google workbook export returned HTTP 200. Production
runtime logs showed the real blocker: the video reader threw on changed
AY–BC headers, which rejected the whole two-sheet snapshot. BC in the live
export is `Media Subrgroup` and BD is `Related Content Link`, while AY–BB
still use their original video headings. No authentication or quota error
was observed in the failing runtime entry.

The reader recognizes legacy, revised, and the observed mixed headers,
including this spelling of BC. It selects the related column by its heading.
An unrecognized layout omits ambiguous media and logs a warning instead of
blocking new catalogue data. Recognition of new headings does not itself
activate group/subgroup pages; those are subsequent phases.

The snapshot now revalidates after 300 seconds, on incoming traffic. The first
request after expiration can receive the previous snapshot while refresh runs;
an open visible page checks for changes once a minute. No dedicated cron or
database has been added. The footer continues to use the actual successful
snapshot time and indicates a known failure or an overdue update.

Private Preview's Sync Now makes a same-origin, session-authenticated POST.
It fetches and validates both tabs as a unit before touching the cache, then
stores the prevalidated result through the normal shared cache path. The
button shows progress and outcome. A per-worker in-flight guard and 60-second
cooldown limit repeated requests; as before, there is no shared lock or
globally ordered source revision across Vercel instances.

Local evidence: the actual downloaded workbook imported 4,013 records,
including #4017, 13 journeys and one supported video row. Unit tests cover
both complete schemas, the observed mixed schema, hidden subgroup handling
and unrecognized headings. The production-build fixture passed authenticated
Sync Now, unauthorized access, cooldown, publication and an upstream 503
without advancing the last successful timestamp.

No sheet data or permissions were modified. Fix `4638a92` was deployed to
Vercel Production (`dpl_HgpMbswVHhvHk8ECSp6jzPLHr2rc`). #4017 appeared in
New Arrivals and the Library Introduction appeared on About. Authenticated
Sync Now returned success at 9:16:24 AM IST, the public snapshot advanced at
9:16:28 AM, and a later ordinary request triggered another successful automatic
refresh at 9:21:38 AM IST without any manual trigger or redeployment.
Subsequent public observations showed successful snapshots at 9:35:31 AM and
9:43:54 AM IST, confirming the refresh continued across further intervals.
