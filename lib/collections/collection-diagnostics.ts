import type { PublicAudio } from "@/lib/domain/audio";
import type { Collection } from "@/lib/domain/collection";
import { collectionMatchingKey, partMatchingKey } from "./collection-names";
import { listeningOrder } from "./listening-order";

/** Private server diagnostics; never a publication/visibility filter. */
export function collectionDiagnostics(
  collections: readonly Collection[],
  audios: readonly PublicAudio[],
) {
  const keys = new Set(
    collections.flatMap((c) =>
      c.parts.map(
        (p) => `${collectionMatchingKey(c.name)}\0${partMatchingKey(p.name)}`,
      ),
    ),
  );
  const unmatched: {
    audioNumber?: string;
    collectionName: string;
    partName: string;
  }[] = [];
  const orders = new Map<string, string[]>();
  const numbers = new Map<string, string[]>();
  for (const audio of audios)
    for (const m of audio.collectionMemberships ?? []) {
      const key = `${collectionMatchingKey(m.collectionName)}\0${partMatchingKey(m.partName)}`;
      if (!keys.has(key))
        unmatched.push({
          audioNumber: audio.audioNumber,
          collectionName: m.collectionName,
          partName: m.partName,
        });
      if (audio.audioNumber) {
        const numberKey = `${key}\0${audio.audioNumber}`;
        numbers.set(numberKey, [...(numbers.get(numberKey) ?? []), audio.id]);
      }
      const order = listeningOrder(m.partOrder);
      if (order) {
        const k = `${key}\0${order.join(".")}`;
        orders.set(k, [
          ...(orders.get(k) ?? []),
          audio.audioNumber ?? audio.id,
        ]);
      }
    }
  return {
    unmatched,
    duplicateNumbers: [...numbers]
      .filter(([, ids]) => ids.length > 1)
      .map(([key]) => key),
    duplicateOrders: [...orders]
      .filter(([, numbers]) => numbers.length > 1)
      .map(([key, audioNumbers]) => ({ key, audioNumbers })),
  };
}
