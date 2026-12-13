# Enpani Sheet Sync Recovery Implementation Plan

## Phase 1 gate

1. Reproduce the failed import using the exact legacy/transition headings
   found in the live export. Extend the video reader to accept recognized
   headers in their existing positions, fail closed on ambiguous media, and
   report mismatches without rejecting either catalogue worksheet.
2. Set snapshot revalidation to 300 seconds. Keep the last accepted snapshot
   and show a discreet warning if the worker observes a failed refresh or
   sees an overdue last-success timestamp.
3. Add an authenticated same-origin preview POST. Validate a fresh snapshot
   before invalidating the shared cache; reuse that snapshot on the cache
   write path. Guard the POST against bursts per worker, and show progress and
   outcome without remounting audio or exposing editor-only snapshot data.
4. Run unit, production-build fixture and live checks, then report the actual
   observed cause, timestamp and verification evidence before proceeding.

## Follow-on phases

- Align each navigation menu with its trigger; share responsive panel
  placement and status presentation while preserving drawer navigation.
- Model media groups, subgroups, ordered assets and explicit Special Category
  associations without changing the workbook. Derive public and private views
  centrally from the same successfully synchronized source.
- Build overview/subgroup routes, media controls, preview links and homepage
  features. Verify old and new layouts, visibility transitions and playback.
- Document phase results, migration headings, deployment and rollback.
