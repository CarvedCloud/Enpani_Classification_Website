import "server-only";
import { mediaKey } from "./media-references";

type SeriesPresentation = {
  subtitle?: string;
  signature?: string[];
  thematic?: string;
  sequential?: string;
  primary?: string;
  sequentialPrimary?: string;
};

const presentations: Record<string, SeriesPresentation> = {
  "margazhi with andal": {
    subtitle: "30 Pasurams • 30 Days of Divine Wisdom",
    signature: [
      "With Andal as our guide,",
      "Krishna as our goal,",
      "and Bhakti as our journey.",
    ],
    thematic: "Experience the Spirit of Margazhi",
    sequential: "Thiruppavai – 30 Pasurams",
    sequentialPrimary: "Pasuram Explanations",
  },
  "gita gems": { primary: "Direct Gita Teachings" },
};

export function seriesPresentation(group: string): SeriesPresentation {
  const key = mediaKey(group);
  return Object.hasOwn(presentations, key) ? presentations[key]! : {};
}
