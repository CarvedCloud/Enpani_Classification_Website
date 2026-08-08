import type { PublicAudio } from "@/lib/domain/audio";
import type {
  AudioRepository,
  SearchQuery,
} from "@/lib/data/repositories/audio-repository";
import { searchAudios } from "@/lib/search/catalogue-search";

/** Development-only repository. It intentionally contains public-safe records only. */
export class InMemoryAudioRepository implements AudioRepository {
  public constructor(private readonly audios: readonly PublicAudio[]) {}

  async getAll(): Promise<PublicAudio[]> {
    return [...this.audios];
  }

  async getById(id: string): Promise<PublicAudio | null> {
    return this.audios.find((audio) => audio.id === id) ?? null;
  }

  async getBySlug(slug: string): Promise<PublicAudio | null> {
    return this.audios.find((audio) => audio.slug === slug) ?? null;
  }

  async search(query: SearchQuery): Promise<PublicAudio[]> {
    return searchAudios(await this.getAll(), query);
  }
}
