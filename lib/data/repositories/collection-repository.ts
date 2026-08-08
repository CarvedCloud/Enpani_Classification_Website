import type { Collection } from "@/lib/domain/collection";

export interface CollectionRepository {
  getAll(): Promise<Collection[]>;
  getBySlug(slug: string): Promise<Collection | null>;
}
