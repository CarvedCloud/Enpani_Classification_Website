import { readFile } from "node:fs/promises";
import path from "node:path";

import { cache } from "react";
import "server-only";

import {
  orderCollections,
  parseCollections,
} from "@/lib/collections/collection-service";
import type { Collection } from "@/lib/domain/collection";
import type { CollectionRepository } from "@/lib/data/repositories/collection-repository";

const COLLECTIONS_PATH = path.join(
  process.cwd(),
  "content",
  "collections.json",
);

export const getLocalCollections = cache(async (): Promise<Collection[]> => {
  const content = await readFile(COLLECTIONS_PATH, "utf8");
  return orderCollections(parseCollections(JSON.parse(content) as unknown));
});

export class LocalCollectionRepository implements CollectionRepository {
  async getAll(): Promise<Collection[]> {
    return getLocalCollections();
  }

  async getBySlug(slug: string): Promise<Collection | null> {
    const collections = await this.getAll();
    return collections.find((collection) => collection.slug === slug) ?? null;
  }
}

export const localCollectionRepository = new LocalCollectionRepository();
