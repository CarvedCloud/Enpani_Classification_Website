import { z } from "zod";

export const collectionPartSchema = z.object({
  id: z.string().min(1),
  collectionId: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1).optional(),
  sortOrder: z.number().int().positive(),
  audioIds: z.array(z.string().min(1)),
});

export const collectionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  subtitle: z.string().optional(),
  isNew: z.boolean().optional(),
  status: z
    .enum(["hidden", "coming-soon", "ongoing", "new", "regular"])
    .optional(),
  aliases: z.array(z.string()).optional(),
  description: z.string().min(1).optional(),
  coverImageUrl: z.string().url().optional(),
  sortOrder: z.number().int().positive().optional(),
  parts: z.array(collectionPartSchema),
});

export type Collection = z.infer<typeof collectionSchema>;
export type CollectionPart = z.infer<typeof collectionPartSchema>;
export type CollectionStatus = NonNullable<Collection["status"]>;
