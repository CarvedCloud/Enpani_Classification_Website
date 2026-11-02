import type { PublicAudio } from "@/lib/domain/audio";

export type SearchQuery = {
  query?: string;
  mainCategory?: string;
  subcategory?: string;
  numberFrom?: string;
  numberTo?: string;
  dateFrom?: string;
  dateTo?: string;
  mainGroup?: string;
  subGroup?: string;
  collectionId?: string;
  sort?: "relevance" | "title-asc";
  page?: number;
  pageSize?: number;
};

export interface AudioRepository {
  getAll(): Promise<PublicAudio[]>;
  getById(id: string): Promise<PublicAudio | null>;
  getBySlug(slug: string): Promise<PublicAudio | null>;
  search(query: SearchQuery): Promise<PublicAudio[]>;
}
