import { z } from "zod";

/**
 * `kind` intentionally remains an open string. Known values include
 * `direct-audio` and `youtube`; a new provider can be introduced without
 * changing the Audio record shape.
 */
export const audioSourceSchema = z.object({
  id: z.string().min(1),
  kind: z.string().min(1),
  url: z.string().url(),
  label: z.string().min(1).optional(),
  mediaType: z.string().min(1).optional(),
});

/** An explicit editorial membership; it is never derived from taxonomy text. */
export const audioCollectionMembershipSchema = z.object({
  collectionName: z.string().min(1),
  partName: z.string().min(1),
  partOrder: z.string().min(1).optional(),
});

export const editorialMetadataSchema = z.object({
  comments: z.string().min(1).optional(),
  volunteerName: z.string().min(1).optional(),
  checkedBy: z.string().min(1).optional(),
});

export const importedAudioSchema = z.object({
  id: z.string().min(1),
  sourceRow: z.number().int().positive(),
  sourceReference: z.string().min(1).optional(),
  sourceRecordId: z.string().min(1).optional(),
  audioNumber: z.string().min(1).optional(),
  title: z.string().min(1),
  translatedTitle: z.string().min(1).optional(),
  slug: z.string().min(1),

  mainCategory: z.string().min(1).optional(),
  subcategory: z.string().min(1).optional(),
  mainGroup: z.string().min(1).optional(),
  subGroup: z.string().min(1).optional(),

  question: z.string().min(1).optional(),
  tags: z.array(z.string().min(1)).default([]),
  sources: z.array(audioSourceSchema).default([]),
  collectionMemberships: z.array(audioCollectionMembershipSchema).default([]),

  speaker: z.string().min(1).optional(),
  language: z.string().min(1).optional(),
  durationSeconds: z.number().int().positive().optional(),
  description: z.string().min(1).optional(),
  englishTranscription: z.string().min(1).optional(),
  tamilTranscription: z.string().min(1).optional(),
  thumbnailUrl: z.string().url().optional(),
  publishedAt: z.string().min(1).optional(),
  createdAt: z.string().min(1).optional(),
  featured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  scripture: z.string().min(1).optional(),
  occasion: z.string().min(1).optional(),
  sortOrder: z.number().int().optional(),

  editorial: editorialMetadataSchema.default({}),
});

export type AudioSource = z.infer<typeof audioSourceSchema>;
export type AudioCollectionMembership = z.infer<
  typeof audioCollectionMembershipSchema
>;
export type ImportedAudio = z.infer<typeof importedAudioSchema>;
export type EditorialMetadata = z.infer<typeof editorialMetadataSchema>;

/** Fields deliberately excluded from browser catalogue payloads. */
export type PublicAudio = Omit<
  ImportedAudio,
  | "sourceRow"
  | "sourceReference"
  | "sourceRecordId"
  | "editorial"
  | "collectionMemberships"
> & {
  /** Optional in callers that construct legacy fixture records. */
  collectionMemberships?: AudioCollectionMembership[];
};

export function toPublicAudio(audio: ImportedAudio): PublicAudio {
  const publicAudio = { ...audio };

  delete (publicAudio as Partial<ImportedAudio>).editorial;
  delete (publicAudio as Partial<ImportedAudio>).sourceRecordId;
  delete (publicAudio as Partial<ImportedAudio>).sourceReference;
  delete (publicAudio as Partial<ImportedAudio>).sourceRow;

  return publicAudio as PublicAudio;
}
