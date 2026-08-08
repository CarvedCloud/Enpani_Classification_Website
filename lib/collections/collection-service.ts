import { z } from "zod";

import {
  collectionSchema,
  type Collection,
  type CollectionPart,
} from "@/lib/domain/collection";
import type { PublicAudio } from "@/lib/domain/audio";

const collectionsSchema = z.array(collectionSchema);

function assertUnique(values: readonly string[], label: string): void {
  if (new Set(values).size !== values.length) {
    throw new Error(
      `Collection configuration contains duplicate ${label} values.`,
    );
  }
}

/** Validates editorial collection data without deriving any taxonomy mappings. */
export function parseCollections(value: unknown): Collection[] {
  const collections = collectionsSchema.parse(value);

  assertUnique(
    collections.map((collection) => collection.id),
    "collection IDs",
  );
  assertUnique(
    collections.map((collection) => collection.slug),
    "collection slugs",
  );

  for (const collection of collections) {
    assertUnique(
      collection.parts.map((part) => part.id),
      `part IDs in ${collection.id}`,
    );

    for (const part of collection.parts) {
      if (part.collectionId !== collection.id) {
        throw new Error(
          `Collection part ${part.id} does not belong to ${collection.id}.`,
        );
      }
    }
  }

  return collections;
}

/** Uses explicit editorial sort order where supplied, otherwise preserves file order. */
export function orderCollections(
  collections: readonly Collection[],
): Collection[] {
  return collections
    .map((collection, index) => ({ collection, index }))
    .sort((left, right) => {
      if (
        left.collection.sortOrder === undefined &&
        right.collection.sortOrder === undefined
      ) {
        return left.index - right.index;
      }
      if (left.collection.sortOrder === undefined) return 1;
      if (right.collection.sortOrder === undefined) return -1;
      return (
        left.collection.sortOrder - right.collection.sortOrder ||
        left.index - right.index
      );
    })
    .map(({ collection }) => collection);
}

export function orderCollectionParts(
  parts: readonly CollectionPart[],
): CollectionPart[] {
  return [...parts].sort((left, right) => left.sortOrder - right.sortOrder);
}

export type ResolvedCollectionPart = {
  part: CollectionPart;
  audios: PublicAudio[];
  missingAudioIds: string[];
};

/** Resolves only explicit audio IDs from a collection's parts. */
export function resolveCollectionParts(
  collection: Collection,
  audios: readonly PublicAudio[],
): ResolvedCollectionPart[] {
  const audiosById = new Map(audios.map((audio) => [audio.id, audio]));

  return orderCollectionParts(collection.parts).map((part) => {
    const missingAudioIds: string[] = [];
    const resolvedAudios = part.audioIds.flatMap((audioId) => {
      const audio = audiosById.get(audioId);
      if (!audio) {
        missingAudioIds.push(audioId);
        return [];
      }
      return [audio];
    });

    return { part, audios: resolvedAudios, missingAudioIds };
  });
}
