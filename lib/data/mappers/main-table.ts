import { importedAudioSchema, type ImportedAudio } from "@/lib/domain/audio";

export const MAIN_TABLE_HEADERS = {
  recordId: "Record ID",
  audioNumber: "EnPani #",
  title: "Title",
  translatedTitle: "Translated",
  mainCategory: "Main Category",
  subcategory: "Subcategory",
  mainGroup: "Main Group",
  subGroup: "Sub Group",
  question: "Question",
  tags: "Tags",
  comments: "Comments",
  volunteerName: "Volunteer Name",
  checkedBy: "Checked by",
  directAudioUrl: "Direct Audio URL",
  audioLink: "Audio link",
  youtubeUrl: "YouTube URL",
  videoLink: "Video Link",
  videoLinkLowercase: "Video link",
  collectionName: "Collection Name",
  collectionPart: "Collection Part",
  collectionPartOrder: "Collection Part Order",
  speaker: "Speaker",
  language: "Language",
  durationSeconds: "Duration Seconds",
  description: "Description",
  englishTranscription: "English Transcription",
  tamilTranscription: "Tamil Transcription",
  artworkUrl: "Artwork URL",
  scripture: "Scripture",
  occasion: "Occasion",
} as const;

export type MainTableRow = Record<string, string | undefined>;

function optionalText(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

/** Preserve every nonblank character of Sheet-authored written content. */
function writtenText(value: string | undefined): string | undefined {
  return value?.trim() ? value : undefined;
}

function stableAudioId(seed: string): string {
  let hash = 2166136261;

  for (const character of seed) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }

  return `audio_${(hash >>> 0).toString(36)}`;
}

function createSlug(title: string, id: string): string {
  const readableTitle = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("en")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);

  return `${readableTitle || "audio"}-${id.replace(/^audio_/, "")}`;
}

function parseTags(value: string | undefined): string[] {
  const tags = optionalText(value);
  return tags
    ? tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];
}

function parsePositiveInteger(
  value: string | undefined,
  header: string,
  sourceRow: number,
): number | undefined {
  const text = optionalText(value);

  if (!text) return undefined;

  const parsed = Number(text);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(
      `Main Table row ${sourceRow} has an invalid ${header} value.`,
    );
  }

  return parsed;
}

/**
 * Maps header-based Sheet/CSV data once, at the repository boundary. No UI
 * component knows about spreadsheet headers or column letters.
 */
export function mapMainTableRow(
  row: MainTableRow,
  sourceRow: number,
  sourceReference?: string,
): ImportedAudio {
  const title = optionalText(row[MAIN_TABLE_HEADERS.title]);

  if (!title) {
    throw new Error(`Main Table row ${sourceRow} is missing a Title.`);
  }

  const audioNumber = optionalText(row[MAIN_TABLE_HEADERS.audioNumber]);
  const sourceRecordId = optionalText(row[MAIN_TABLE_HEADERS.recordId]);
  const id = stableAudioId(sourceRecordId ?? `main-table-row:${sourceRow}`);
  const directAudioUrl =
    optionalText(row[MAIN_TABLE_HEADERS.directAudioUrl]) ??
    optionalText(row[MAIN_TABLE_HEADERS.audioLink]);
  const youtubeUrl =
    optionalText(row[MAIN_TABLE_HEADERS.youtubeUrl]) ??
    optionalText(row[MAIN_TABLE_HEADERS.videoLink]) ??
    optionalText(row[MAIN_TABLE_HEADERS.videoLinkLowercase]);
  const collectionName = optionalText(row[MAIN_TABLE_HEADERS.collectionName]);
  const collectionPart = optionalText(row[MAIN_TABLE_HEADERS.collectionPart]);

  return importedAudioSchema.parse({
    id,
    sourceRow,
    sourceReference: optionalText(sourceReference),
    sourceRecordId,
    audioNumber,
    title,
    translatedTitle: optionalText(row[MAIN_TABLE_HEADERS.translatedTitle]),
    slug: createSlug(title, id),
    mainCategory: optionalText(row[MAIN_TABLE_HEADERS.mainCategory]),
    subcategory: optionalText(row[MAIN_TABLE_HEADERS.subcategory]),
    mainGroup: optionalText(row[MAIN_TABLE_HEADERS.mainGroup]),
    subGroup: optionalText(row[MAIN_TABLE_HEADERS.subGroup]),
    question: optionalText(row[MAIN_TABLE_HEADERS.question]),
    tags: parseTags(row[MAIN_TABLE_HEADERS.tags]),
    // Source URLs are live-sheet enrichment fields. They are mapped only from
    // their explicit cells and are never inferred from source text.
    sources: [
      ...(directAudioUrl
        ? [
            {
              id: `${id}:direct-audio`,
              kind: "direct-audio",
              url: directAudioUrl,
            },
          ]
        : []),
      ...(youtubeUrl
        ? [
            {
              id: `${id}:youtube`,
              kind: "youtube",
              url: youtubeUrl,
            },
          ]
        : []),
    ],
    collectionMemberships:
      collectionName && collectionPart
        ? [
            {
              collectionName,
              partName: collectionPart,
              partOrder: optionalText(
                row[MAIN_TABLE_HEADERS.collectionPartOrder],
              ),
            },
          ]
        : [],
    speaker: optionalText(row[MAIN_TABLE_HEADERS.speaker]),
    language: optionalText(row[MAIN_TABLE_HEADERS.language]),
    durationSeconds: parsePositiveInteger(
      row[MAIN_TABLE_HEADERS.durationSeconds],
      MAIN_TABLE_HEADERS.durationSeconds,
      sourceRow,
    ),
    description: writtenText(row[MAIN_TABLE_HEADERS.description]),
    englishTranscription: writtenText(
      row[MAIN_TABLE_HEADERS.englishTranscription],
    ),
    tamilTranscription: writtenText(row[MAIN_TABLE_HEADERS.tamilTranscription]),
    thumbnailUrl: optionalText(row[MAIN_TABLE_HEADERS.artworkUrl]),
    scripture: optionalText(row[MAIN_TABLE_HEADERS.scripture]),
    occasion: optionalText(row[MAIN_TABLE_HEADERS.occasion]),
    editorial: {
      comments: optionalText(row[MAIN_TABLE_HEADERS.comments]),
      volunteerName: optionalText(row[MAIN_TABLE_HEADERS.volunteerName]),
      checkedBy: optionalText(row[MAIN_TABLE_HEADERS.checkedBy]),
    },
  });
}
