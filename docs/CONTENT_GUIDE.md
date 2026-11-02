# Content guide

- Use source Main Category and Subcategory values exactly for primary browsing.
- Preserve Main Group and Sub Group as separate secondary metadata.
- Do not create inferred collections from taxonomy values.
- Records lacking a Main Category remain in the catalogue for later search/enrichment, but do not appear in an invented public category.
- Maintain all per-EnPani content in the Google Sheet Main Table. Description is the English summary, English Transcription is the full English text, and Tamil Transcription is the full Tamil text. The website never generates, rewrites, translates or migrates those cells.
- Collections and parts are maintained in the live Group Headings tab, with exact collection memberships and ordering in Main Table. `content/collections.json` is only a legacy local fixture, not live editorial input.
- Do not surface Volunteer Name, Checked by, or other internal editorial information.
- Do not invent speakers, durations, descriptions, images, direct URLs, YouTube URLs, popularity, or newness, except for the explicitly approved temporary local YouTube placeholder described below.
- Add source enrichment through explicit `sources` entries: use `kind: "direct-audio"` for a browser-playable audio URL and `kind: "youtube"` for a YouTube URL. A record may have both. Each source needs its own stable source ID; URLs are never derived from a title.
- Keep source URLs external to the repository and Vercel. The application stores references only and does not accept audio uploads.
- The local CSV adapter retains the historically approved temporary YouTube fixture. The deployed site reads only the live Sheet and does not add that placeholder to live records or copy it into Sheets.
- Every EnPani with at least one nonblank written field is eligible for Read & Reflect automatically. Empty all three fields to remove the reading entry without removing the listening record. There is no draft/approval flag to maintain.
- Keep existing legacy English text in Description until you choose to move it to English Transcription yourself. The website will display it exactly under English Summary in the meantime.
- The live Sheet has no publication-date field. Confirm the intended source/header/format before adding one; no other date or row ordering is used as a substitute.
