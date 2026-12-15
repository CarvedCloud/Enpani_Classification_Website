import { takeStatusFlags } from "@/lib/collections/status-flags";
import type { GoogleSheetValues } from "@/lib/data/mappers/google-sheet-values";
import type { ImportedAudio } from "@/lib/domain/audio";

const markers = [
  "featured",
  "hidden",
  "new",
  "ongoing",
  "introductory",
  "sequential",
] as const;
export const mediaKey = (text: string) =>
  text.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
const referenceKey = (text: string) =>
  mediaKey(takeStatusFlags(text.normalize("NFKC"), markers).text);
const list = (text: string) =>
  text
    .split(/[,\r\n]+/)
    .map(referenceKey)
    .filter(Boolean);
function referenceList(text: string) {
  return text.split(/[,\r\n]+/).flatMap((value) => {
    const parsed = takeStatusFlags(value.normalize("NFKC"), [
      ...markers,
      "primary",
    ] as const);
    const key = mediaKey(parsed.text);
    return key
      ? [{ key, primary: parsed.flags.has("primary") && !parsed.malformed }]
      : [];
  });
}
export const mediaMappingKey = (group: string, subgroup: string) =>
  `${group}\0${subgroup}`;

export function readMediaReferences(
  [header = [], ...rows]: GoogleSheetValues,
  audios: readonly Pick<ImportedAudio, "sourceRow" | "id">[],
  warn: (message: string) => void,
) {
  const columns = header.map((entry) => mediaKey(String(entry ?? "")));
  const categoryColumn = columns.indexOf("special category");
  const referenceColumn = columns.indexOf("special reference");
  const mappings = new Map<string, Map<string, boolean>>();
  if (categoryColumn < 0 || referenceColumn < 0) return mappings;

  const add = (
    group: string,
    references: ReturnType<typeof referenceList>,
    id: string,
  ) => {
    for (const reference of references) {
      const key = mediaMappingKey(group, reference.key);
      const ids = mappings.get(key) ?? new Map<string, boolean>();
      ids.set(id, reference.primary || ids.get(id) === true);
      mappings.set(key, ids);
    }
  };
  let ambiguousCount = 0;
  for (const audio of audios) {
    const row = rows[audio.sourceRow - 2] ?? [];
    const categories = [...new Set(list(String(row[categoryColumn] ?? "")))];
    const references = String(row[referenceColumn] ?? "").trim();
    if (!categories.length || !references) continue;
    const blocks = references.split(/[;\r\n]+/).filter((block) => block.trim());
    if (categories.length === 1) {
      const group = categories[0]!;
      for (const block of blocks) {
        const [left, right] = splitBlock(block);
        add(
          group,
          referenceList(referenceKey(left) === group ? right : block),
          audio.id,
        );
      }
      continue;
    }
    let issue = false;
    for (const block of blocks) {
      const [name, value] = splitBlock(block);
      const group = referenceKey(name);
      const keys = referenceList(value);
      if (!categories.includes(group) || !keys.length) {
        issue = true;
        continue;
      }
      add(group, keys, audio.id);
    }
    if (issue && ++ambiguousCount <= 10)
      warn(
        `[enpani-sync] Ambiguous Special Category/Reference mapping at Main Table row ${audio.sourceRow}; unresolved references skipped.`,
      );
  }
  if (ambiguousCount > 10)
    warn(
      `[enpani-sync] ${ambiguousCount} Main Table rows had ambiguous media mappings; first 10 reported.`,
    );
  return mappings;
}

function splitBlock(block: string): [string, string] {
  const separator = block.indexOf(":");
  return separator < 0
    ? ["", ""]
    : [block.slice(0, separator), block.slice(separator + 1)];
}
