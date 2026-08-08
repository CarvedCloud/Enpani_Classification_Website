# Content guide

- Use source Main Category and Subcategory values exactly for primary browsing.
- Preserve Main Group and Sub Group as separate secondary metadata.
- Do not create inferred collections from taxonomy values.
- Records lacking a Main Category remain in the catalogue for later search/enrichment, but do not appear in an invented public category.
- Collections, parts, descriptions, ordering, and cover artwork are supplied separately by editorial owners.
- Add a collection only through the approved `content/collections.json` mapping format. Its parts must reference explicit audio IDs and use positive editorial order values.
- Do not surface Volunteer Name, Checked by, or other internal editorial information.
- Do not invent speakers, durations, descriptions, images, direct URLs, YouTube URLs, popularity, or newness, except for the explicitly approved temporary local YouTube placeholder described below.
- Add source enrichment through explicit `sources` entries: use `kind: "direct-audio"` for a browser-playable audio URL and `kind: "youtube"` for a YouTube URL. A record may have both. Each source needs its own stable source ID; URLs are never derived from a title.
- Keep source URLs external to the repository and Vercel. The application stores references only and does not accept audio uploads.
- Static CSV mode currently assigns every local record the user-approved `https://www.youtube.com/watch?v=dQw4w9WgXcQ` YouTube placeholder. It is labelled as temporary, is never used as `direct-audio`, and must be replaced—not copied into the Google Sheet—when actual per-record sources are supplied.
