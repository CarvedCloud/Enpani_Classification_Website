# Data model

## Classification

Each audio preserves two independent source classifications:

```text
Main Category → Subcategory     (primary public browsing taxonomy)
Main Group    → Sub Group       (secondary metadata)
```

Collections are not classification. A collection holds ordered parts, and parts reference `Audio.id` values. In the live Sheet, each audio’s explicit collection membership is preserved as:

```ts
type AudioCollectionMembership = {
  collectionName: string;
  partName: string;
  partOrder?: string;
};
```

## Audio sources

`Audio` has `sources: AudioSource[]`; it does not have a single `audioUrl` field.

```ts
type AudioSource = {
  id: string;
  kind: string; // known: "direct-audio", "youtube"; intentionally extensible
  url: string;
  label?: string;
  mediaType?: string;
};
```

An audio may have zero sources while enrichment is pending, one direct source, one YouTube source, both, or a future provider. The shared player prefers `direct-audio` and falls back to supported YouTube embeds; other future source kinds require an explicit adapter before playback. Missing/unplayable records remain in collection displays and are skipped by continuous playback.

The player owns one active native/YouTube transport and a queue of public playback projections with optional part names. Direct and YouTube URLs are never inferred from titles or taxonomy. Other future source kinds remain valid records but require an explicit adapter before use. Stop clears the queue/time; summaries retain completed/skipped counts and skipped-record titles/numbers.

The live `Main Table` maps `Audio link` to `direct-audio` and `Video link` to `youtube`. Existing `Direct Audio URL`, `YouTube URL`, and `Video Link` header variants are also supported. Neither source is invented when a cell is blank.

## Imported and public records

`ImportedAudio` holds source-aware information, optional future enrichment (speaker, language, duration, artwork, description, dates, scripture, occasion, flags), and an `editorial` object.

`PublicAudio` excludes `sourceRow`, `sourceReference`, `sourceRecordId`, and all editorial metadata. In particular, Volunteer Name and Checked by never reach client payloads. `audioNumber` (the live `EnPani #`) and explicit collection memberships are public display data.

## IDs and source integrity

The planned Google Sheet should include an immutable `Record ID` field. It determines the stable application ID even if a Sheet row moves. `EnPani #` is display data rather than identity for the current public Main Table because the supplied Sheet currently contains duplicate `288` and a blank number row; the importer uses a deterministic source-row migration identity until Record ID is supplied.

Recommended enrichment headers are `Audio link`, `Video link`, `Speaker`, `Language`, `Duration Seconds`, `Description`, `Artwork URL`, `Scripture`, and `Occasion`. Only populated, valid values enter public records; the source model creates no placeholders.

The current CSV's first unnamed value is stored only as `sourceReference`. The inspected source explicitly says it is not a stable public ID, so it is not used for URLs or collection relationships.

## Collections

Collections are separately supplied editorial configuration, not fields inferred from the CSV or taxonomy. The live `Group Headings` tab supplies the Collection Name and ordered Collection Parts; the live Main Table supplies exact audio membership. Each generated `Collection` has an ID, name, slug, sort order, and ordered `CollectionPart[]`. Each part has a positive `sortOrder` and explicit source-backed `audioIds`.

The older `content/collections.json` is retained only as a local fixture; it is not the live collection source.

Live collections additionally expose optional `subtitle`, `isNew` and legacy `aliases`, derived from the existing name cell. Matching and stable URL keys normalize only collection/part presentation metadata. Displayed collection names omit serials/subtitles/NEW while retaining supplied main-title text; part sequence remains `sortOrder`. See `CURATED_JOURNEYS.md` for normalization rules and existing single-membership-per-row limits.

Source classification/display values retain their spelling, case, and Unicode; the existing importer trims their surrounding whitespace. Written fields are an exception: every character of a nonblank Description, English Transcription and Tamil Transcription is preserved, including surrounding whitespace and line/paragraph breaks.

Search uses NFKC, case, punctuation, and whitespace normalization in a derived matching index. It does not write that normalized text back to an audio, taxonomy, or Sheet value.

## Written content and dates

`PublicAudio` carries separate optional `description`, `englishTranscription` and `tamilTranscription` strings from those exact Sheet headers. They remain searchable in full regardless of reading-page eligibility or playback-page presentation. Eligibility is simply at least one nonblank written field; there is no publication-status field. Reading and listening use the same ID and slug.

`publishedAt` remains an optional domain field for metadata compatibility, but the current live Sheet has no corresponding publication-date mapping. Date filtering has been removed at the owner's request; no dates or Sheet fields are invented.
