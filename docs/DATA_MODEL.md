# Data model

## Classification

Each audio preserves two independent source classifications:

```text
Main Category → Subcategory     (primary public browsing taxonomy)
Main Group    → Sub Group       (secondary metadata)
```

Collections are not classification. A collection holds ordered parts, and parts reference `Audio.id` values.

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

An audio may have zero sources while enrichment is pending, one direct source, one YouTube source, both, or a future provider. The player will select a `direct-audio` source only; YouTube and other external sources are presented as labelled external actions.

The Phase 6 player owns one native audio element in the browser and receives the selected public record plus its direct-playable queue. Direct and YouTube URLs are never inferred from titles or taxonomy. Other future source kinds remain valid records but require an explicit UI handler before they are displayed as actions.

The current CSV has no source columns, so its records map to `sources: []`. No placeholder URLs are created.

## Imported and public records

`ImportedAudio` holds source-aware information, optional future enrichment (speaker, language, duration, artwork, description, dates, scripture, occasion, flags), and an `editorial` object.

`PublicAudio` excludes `sourceRow`, `sourceReference`, `sourceRecordId`, and all editorial metadata. In particular, Volunteer Name and Checked by never reach client payloads.

## IDs and source integrity

The planned Google Sheet should include an immutable `Record ID` field. It determines the stable application ID even if a Sheet row moves. Before that field exists, the importer uses a deterministic source-row fallback; it is explicitly a migration bridge, not a long-term identity strategy.

The live Google adapter requires `Record ID` rather than using the fallback. It rejects missing or duplicate IDs before a catalogue can be served. Recommended enrichment headers are `Direct Audio URL`, `YouTube URL`, `Speaker`, `Language`, `Duration Seconds`, `Description`, `Artwork URL`, `Scripture`, and `Occasion`. Only populated, valid values enter public records; the source model creates no placeholders.

The current CSV's first unnamed value is stored only as `sourceReference`. The inspected source explicitly says it is not a stable public ID, so it is not used for URLs or collection relationships.

## Collections

Collections are a separately supplied editorial configuration, not fields inferred from the CSV. Each `Collection` has an ID, name, slug, optional description/cover, optional explicit collection sort order, and ordered `CollectionPart[]`. Each part has a positive `sortOrder` and explicit `audioIds` that will refer to immutable `Record ID`-derived application IDs once those are available in the Sheet.

The current `content/collections.json` is deliberately empty. It is a valid no-content state, not a missing data workaround.

Source display values retain their spelling, case, and Unicode. Only surrounding whitespace is trimmed during import. Search normalization, introduced later, will be separate from stored display values.

Search uses NFKC, case, punctuation, and whitespace normalization in a derived matching index. It does not write that normalized text back to an audio, taxonomy, or Sheet value.
