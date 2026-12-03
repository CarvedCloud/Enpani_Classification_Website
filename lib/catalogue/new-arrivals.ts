import type { PublicAudio } from "@/lib/domain/audio";
import { parseAudioNumber } from "@/lib/search/catalogue-search";

export const NEW_ARRIVALS_LIMIT = 20;

/** Rank valid distinct EnPani numbers before limiting; never mutate Sheet order. */
export function getNewArrivals(
  audios: readonly PublicAudio[],
  limit = NEW_ARRIVALS_LIMIT,
): PublicAudio[] {
  if (!Number.isInteger(limit) || limit <= 0) return [];
  const byNumber = new Map<number, PublicAudio>();
  for (const audio of audios) {
    const number = parseAudioNumber(audio.audioNumber);
    if (number === undefined || number <= 0) continue;
    const existing = byNumber.get(number);
    // A stable content-based tie break avoids changing the selected duplicate
    // when the worksheet is rearranged (source-row IDs are not yet immutable).
    const key = (a: PublicAudio) =>
      JSON.stringify([
        a.title,
        a.translatedTitle,
        a.slug.replace(/-[^-]+$/, ""),
        a.sources.map((source) => [source.kind, source.url]),
      ]);
    if (!existing || key(audio) < key(existing)) byNumber.set(number, audio);
  }
  return [...byNumber]
    .sort(([a], [b]) => b - a)
    .slice(0, limit)
    .map(([, audio]) => audio);
}
