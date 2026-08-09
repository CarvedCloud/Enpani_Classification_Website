import "server-only";

import { getLiveEnpaniLibraryContent } from "@/lib/data/google/live-enpani-library";

/** Shared entry point for live collections, featured audios, and taxonomy order. */
export const liveLibraryRepository = {
  get: getLiveEnpaniLibraryContent,
};
