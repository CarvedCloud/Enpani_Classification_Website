# Curated Journeys and New Arrivals

## Editing in the existing Sheet

No Sheet data, columns or worksheets were changed. Group Headings still supplies Collection Name (AI), Collection Parts (AJ), and featured EnPani numbers/titles/video links (AK–AM); Main Table supplies membership, part and listening order. The importer continues locating these columns by their existing headers, not hardcoded column letters.

Collection Name can contain a serial, title, trailing parenthetical subtitle and final `(new)` marker. The website hides the serial, displays the title and italic subtitle separately, and presents NEW as a badge. The marker is case-insensitive and has no automatic expiry. Only marked journeys appear in **New Journeys to Explore**, in physical Group Headings block order. The section disappears when none are marked. Regular collections, including incompletely mapped and empty collections, remain visible.

Matching strips presentation metadata and normalizes case and whitespace on **both** worksheets. This transformation applies only to collection and collection-part matching, never to Main Category/Subcategory, descriptions, transcriptions or displayed audio titles. Part titles omit their serial while part sequence is retained. Collection Part Order compares integer tuples: `8.9 < 8_10 < 8_11`, with dot/underscore separators, not decimal values. Numeric EnPani number/title provide deterministic tie breaks. Duplicate orders are logged without dropping records; repeated EnPani numbers within a part display once and are reported. Parts use their supplied sequence numbers, then physical order for unnumbered parts. No taxonomy-derived collections or factual content are invented.

Duplicate normalized collection blocks or part-title keys fail validation with an actionable server-side error. The importer does not guess which collection/part owns an audio. Resolve the duplicate names in Sheets; on failed background refresh Next may retain the previous valid snapshot. A cold fetch with invalid configuration shows the existing source-error state. This deliberate fail-closed behavior prevents cross-assignment of content.

Canonical collection URLs use a normalized-title slug/hash, stable across serial, subtitle, NEW, casing and spacing changes. Previous raw-name URLs redirect to the canonical page. Known raw-title and Main Table name variants are aliases; older decorated URLs can be recovered by a unique longest base-title prefix. Renaming the actual main title is an identity change and is outside this presentation-only guarantee. No historical mapping database or Sheet column was added.

The same 15-minute, request-triggered library cache supplies collections, featured links, memberships and badges. The schema cache key was bumped for the new projection. After expiry the next request may serve the old snapshot while refreshing; reload after refresh to see changes. Active queues are intentionally snapshots: changes to media links are picked up in a new playback session after the library refresh, not midway through listening.

## Navigation and playback

Every collection has a numbered Journey Overview with native in-page anchors, smooth scrolling (respecting reduced-motion preferences), scroll margins, and Back to Journey Overview links. All detailed parts remain visible. Play Entire Journey follows part order and per-part listening order; Play This Part stops at that part's end. These controls show media-link counts before playback and are disabled when no supported media links exist. Unplayable/missing-media records remain visible in the collection.

One persistent `PlaybackSession` owns one transport at a time. Direct audio is preferred, YouTube is used when audio is missing or fails, unsupported/missing media is skipped, and ended events advance the queue. Initial loading and stalled playback have a 30-second deadline per attempted source; the YouTube API loader has a 15-second deadline. Repeated loading events cannot extend the same deadline indefinitely. Late events and promises from replaced sources are ignored. Source and listener skips appear with EnPani numbers/titles in the completion/Stop summary.

Pause retains queue and time; Resume continues. **Stop now clears the session queue and resets playback**, as requested, rather than keeping the former stop-to-start queue. Close also dismisses the summary. Previous/Next, seeking, volume and speed remain available. Starting another journey, part, individual Play EnPani, direct audio or Play video replaces the active session. Video detail pages now offer an explicit Play video action that activates the shared embedded player; no independent iframe can keep playing alongside the session. Nothing plays on page opening.

The Now Playing bar shows the current EnPani, part, queue position, time/duration, shared controls, and video when required. Collection entries highlight the selected record in the active part. Its measured height reserves document space so the bar does not cover the end of page content; video and summaries remain bounded and scrollable on smaller screens. Keyboard labels, disabled states and existing library colors/typography are retained. Playback queues contain only media/title metadata, not long written content.

## Provider and device limits

YouTube control uses the official [IFrame Player API](https://developers.google.com/youtube/iframe_api_reference): completion/state/error events, embedded playback, seek/pause/resume and autoplay-blocked handling. Browser autoplay rejection pauses for an explicit Resume rather than counting the record as completed or skipped. Removed, restricted, non-embeddable videos and blocked API requests fall through the error/timeout path. Video IDs are accepted from supplied watch, youtu.be, embed, shorts, live and youtube-nocookie URLs. Other provider kinds remain extensible domain values but need an adapter before continuous playback can use them.

Native Media Session handlers are registered for play/pause/stop/seek/previous/next where supported. OS background/lock-screen playback, especially YouTube on iOS, cannot be guaranteed or forced by the site. It also cannot make audio and video transitions truly gapless across network requests or browser gesture requirements. A content owner may disable embedding; that is handled as a skip, not bypassed. No files are downloaded, proxied, or stored on Vercel.

## New Arrivals

New Arrivals selects the highest **20 distinct positive integer EnPani numbers**, numerically descending, before applying the limit. Blank, nonnumeric, fractional, negative and zero values are ignored. Leading zero variants compare as the same numeric value. Duplicate numbers use a deterministic content-based tie break rather than first/last physical row. Source arrays/worksheets are never mutated. This is independent of media availability and preserves the existing public catalogue eligibility; no new approval status was added. Newly inserted high-number records enter on the next snapshot refresh regardless of insertion position.

## Multiple collections per EnPani

The domain supports an array of independent memberships, and the resolver handles that correctly. **The existing Main Table importer currently reads one collection/part/order tuple per row.** A single row cannot yet author multiple memberships through that singular set of cells. The implementation does not split comma-separated text, duplicate records or change Sheet structure. A future agreed membership representation would require approval; this enhancement does not introduce it.

## Verification

Final checks: lint and type checks passed; 101 unit/component tests (25 files, including the read-only live snapshot) passed; 58 browser tests passed with four expected desktop/mobile applicability skips; production build and `git diff --check` passed. A bounded desktop/phone visual inspection preserved the incumbent layout and improved the mobile player's title/control arrangement. No new dependency was added.

Focused unit/component coverage includes decorated-name variants, stable identity/legacy aliases, nested subtitle parsing, case-insensitive NEW, badge/section removal, physical collection order, empty collections, ambiguous matching keys, independent domain memberships, sequence/order, numeric New Arrivals sorting/deduplication, and mixed-media state transitions. Fake transports and a fake YouTube API exercise ended/error/blocked callbacks, fallback, skip summaries, deadlines, stale events, seeking, replacement and Stop.

Read-only live snapshots verified **4,002 records, five collections, 18 Family EnPanis/six parts, 72 Spiritual Growth EnPanis/eight parts, three featured links, and highest eligible EnPani #4006** at inspection. Adding Family presentation metadata in memory preserved its complete part/membership structures and featured entries. Sorting the downloaded catalogue by Main Category, Subcategory and reverse row order preserved New Arrivals. The actual worksheet was not rearranged or edited.

Live browser journeys exercise overview/back links, legacy routes, six/eight-part pages, mappings, numeric New Arrivals, and persistent audio/video controller integration across route/anchor navigation. Media integration uses deterministic browser media doubles: it does **not** establish remote audibility or playback permission for every supplied URL. Existing search, Read & Reflect, footer, About and tablet-navigation regressions are retained. Tests whose static written-field assumptions had become stale were updated for the current live content.

No physical-device, background/lock-screen or real YouTube permission test was available. Android/iPad-sized Chromium touch emulation is not Safari verification. No assertion of gapless or unconditional automatic playback is made. Before wider release, listen to a short mixed audio/video journey on an actual iPad/Android device, test blocked/non-embeddable videos, pause/lock/resume, and confirm Media Session behavior. The existing source-row identity bridge for audios remains; an immutable Record ID is still the recommended separately approved future Sheet improvement.
