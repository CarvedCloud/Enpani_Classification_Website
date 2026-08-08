import { getLocalPublicCatalogue } from "@/lib/data/local/csv-catalogue";
import type { AudioRepository } from "@/lib/data/repositories/audio-repository";
import type { SearchQuery } from "@/lib/data/repositories/audio-repository";
import type { PublicAudio } from "@/lib/domain/audio";
import { searchAudios } from "@/lib/search/catalogue-search";

/**
 * Local development repository backed by the supplied CSV. It emits the
 * public-safe projection only; source/editorial metadata stays server-side.
 */
export class LocalCsvAudioRepository implements AudioRepository {
  async getAll(): Promise<PublicAudio[]> {
    return getLocalPublicCatalogue();
  }

  async getById(id: string): Promise<PublicAudio | null> {
    const catalogue = await this.getAll();
    return catalogue.find((audio) => audio.id === id) ?? null;
  }

  async getBySlug(slug: string): Promise<PublicAudio | null> {
    const catalogue = await this.getAll();
    return catalogue.find((audio) => audio.slug === slug) ?? null;
  }

  async search(query: SearchQuery): Promise<PublicAudio[]> {
    return searchAudios(await this.getAll(), query);
  }
}

export const localCsvAudioRepository = new LocalCsvAudioRepository();
