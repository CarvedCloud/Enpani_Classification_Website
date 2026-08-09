import "server-only";

import { getLiveEnpaniLibraryContent } from "@/lib/data/google/live-enpani-library";
import type { AudioRepository } from "@/lib/data/repositories/audio-repository";

/** The public live Sheet is the current catalogue source. */
export const catalogueRepository: AudioRepository = {
  async getAll() {
    return (await getLiveEnpaniLibraryContent()).audios;
  },
  async getById(id) {
    return (await this.getAll()).find((audio) => audio.id === id) ?? null;
  },
  async getBySlug(slug) {
    return (await this.getAll()).find((audio) => audio.slug === slug) ?? null;
  },
  async search(query) {
    const { searchAudios } = await import("@/lib/search/catalogue-search");
    return searchAudios(await this.getAll(), query);
  },
};

export const catalogueSource = "public-google-sheets";
