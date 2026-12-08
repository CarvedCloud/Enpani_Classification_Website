import { takeStatusFlags, takeTrailingGroup } from "./status-flags";

export function collectionEditorialFlag(value: string) {
  const { flags, issue } = takeStatusFlags(value, [
    "hidden",
    "ongoing",
    "new",
  ] as const);
  const flag =
    issue || flags.has("hidden")
      ? "hidden"
      : flags.has("ongoing")
        ? "ongoing"
        : flags.has("new")
          ? "new"
          : "regular";
  return { flag, issue } as const;
}

/** Presentation parsing is limited to collections; source taxonomy is untouched. */
export function collectionPresentation(value: string) {
  const stripped = takeStatusFlags(value, ["hidden", "ongoing", "new"]).text;
  const [title, subtitle] = takeTrailingGroup(
    stripped.replace(/^\d+\s*[.)]\s*/, ""),
    "(",
    ")",
  );
  return {
    title,
    subtitle,
    isNew: collectionEditorialFlag(value).flag === "new",
  };
}

export function collectionMatchingKey(value: string): string {
  return collectionPresentation(value)
    .title.normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function partPresentation(value: string) {
  const number = value.match(/^\s*(\d+)\s*[.)]\s*/);
  return {
    title: value.replace(/^\s*\d+\s*[.)]\s*/, "").trim(),
    number: number ? Number(number[1]) : undefined,
  };
}

export function partMatchingKey(value: string): string {
  return partPresentation(value)
    .title.normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function nameHash(value: string): string {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function slugText(value: string): string {
  return (
    value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "collection"
  );
}

export function collectionSlug(value: string): string {
  const key = collectionMatchingKey(value);
  return `${slugText(key)}-${nameHash(key)}`;
}

export function legacyCollectionSlug(value: string): string {
  return `${slugText(value)}-${nameHash(value)}`;
}

export function findCollectionBySlug<
  T extends { slug: string; name: string; aliases?: string[] },
>(collections: readonly T[], slug: string): T | undefined {
  const exact = collections.find(
    (c) => c.slug === slug || c.aliases?.includes(slug),
  );
  if (exact) return exact;
  // Older releases hashed presentation metadata. Recover these links using the
  // longest unique base-title prefix even after a subtitle/NEW marker is removed.
  const candidates = collections.filter(
    (c) => slug.startsWith(`${slugText(c.name)}-`) && /-[a-z0-9]+$/.test(slug),
  );
  candidates.sort((a, b) => slugText(b.name).length - slugText(a.name).length);
  return candidates.length === 1 ||
    (candidates[0] &&
      slugText(candidates[0].name).length >
        slugText(candidates[1]?.name ?? "").length)
    ? candidates[0]
    : undefined;
}
