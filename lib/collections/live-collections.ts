import type { PublicAudio } from "@/lib/domain/audio";
import type { Collection, CollectionStatus } from "@/lib/domain/collection";
import { compareListeningOrder } from "./listening-order";
import {
  collectionMatchingKey,
  collectionEditorialFlag,
  collectionPresentation,
  collectionSlug,
  legacyCollectionSlug,
  nameHash,
  partMatchingKey,
  partPresentation,
} from "./collection-names";

export function buildLiveCollections(
  rows: readonly { name: string; part: string }[],
  audios: readonly PublicAudio[],
): Collection[] {
  const blocks: { name: string; parts: string[] }[] = [];
  const keys = new Set<string>();
  let current: (typeof blocks)[number] | undefined;
  for (const row of rows) {
    if (row.name && row.name !== current?.name) {
      const key = collectionMatchingKey(row.name);
      if (!key || keys.has(key))
        throw new Error(
          `Ambiguous collection matching key: “${key}”. Check Group Headings collection names.`,
        );
      keys.add(key);
      current = { name: row.name, parts: [] };
      blocks.push(current);
    }
    if (row.part && current) {
      const key = partMatchingKey(row.part);
      if (!key || current.parts.some((p) => partMatchingKey(p) === key))
        throw new Error(
          `Ambiguous part matching key “${key}” in ${current.name}.`,
        );
      current.parts.push(row.part);
    }
  }
  return blocks.map((block, index) => {
    const key = collectionMatchingKey(block.name);
    const presentation = collectionPresentation(block.name);
    const id = `collection_${nameHash(key)}`;
    const memberships = audios.flatMap((audio) =>
      (audio.collectionMemberships ?? [])
        .filter((m) => collectionMatchingKey(m.collectionName) === key)
        .map((m) => ({ audio, m })),
    );
    const aliases = new Set([
      legacyCollectionSlug(block.name),
      legacyCollectionSlug(presentation.title),
      ...memberships.map(({ m }) => legacyCollectionSlug(m.collectionName)),
    ]);
    const { flag, issue } = collectionEditorialFlag(block.name);
    if (issue)
      console.warn(
        "[enpani-sync] Journey status conflict or malformed flag in collection block",
        index + 1,
      );
    const collection: Collection = {
      id,
      name: presentation.title,
      subtitle: presentation.subtitle,
      slug: collectionSlug(block.name),
      aliases: [...aliases],
      sortOrder: index + 1,
      parts: block.parts.map((name, partIndex) => {
        const partKey = partMatchingKey(name);
        const entries = memberships.filter(
          ({ m }) => partMatchingKey(m.partName) === partKey,
        );
        const ids = new Set<string>();
        const sorted = entries
          .sort((a, b) => {
            return (
              compareListeningOrder(a.m.partOrder, b.m.partOrder) ||
              (a.audio.audioNumber ?? "").localeCompare(
                b.audio.audioNumber ?? "",
                undefined,
                { numeric: true },
              ) ||
              a.audio.title.localeCompare(b.audio.title)
            );
          })
          .filter(({ audio }) => {
            const identity = audio.audioNumber?.trim()
              ? `number:${audio.audioNumber.trim()}`
              : `id:${audio.id}`;
            if (ids.has(identity)) return false;
            ids.add(identity);
            return true;
          });
        return {
          id: `${id}:${nameHash(partKey)}`,
          collectionId: id,
          name: partPresentation(name).title,
          sortOrder: partPresentation(name).number || partIndex + 1,
          audioIds: sorted.map(({ audio }) => audio.id),
        };
      }),
    };
    const status: CollectionStatus =
      flag === "hidden"
        ? "hidden"
        : collection.parts.some((p) => p.audioIds.length)
          ? flag
          : "coming-soon";
    return { ...collection, status, isNew: status === "new" };
  });
}
