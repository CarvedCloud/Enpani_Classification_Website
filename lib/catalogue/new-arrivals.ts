import type { PublicAudio } from "@/lib/domain/audio";

export const NEW_ARRIVALS_LIMIT = 20;

/**
 * The public Sheet has no publication-date field. Its current row order is
 * therefore the only supplied basis for New Arrivals: the final rows appear
 * first, while preserving their exact source order.
 */
export function getNewArrivals(
  audios: readonly PublicAudio[],
  limit = NEW_ARRIVALS_LIMIT,
): PublicAudio[] {
  return audios.slice(-limit).reverse();
}
