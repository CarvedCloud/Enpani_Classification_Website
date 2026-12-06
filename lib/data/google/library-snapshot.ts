import "server-only";
import { gzipSync, gunzipSync } from "node:zlib";

/** Cache the public projection, compressed, not the complete/private workbook. */
export function packSnapshot<T>(value: T): string {
  const packed = gzipSync(JSON.stringify(value)).toString("base64");
  if (packed.length > 1_900_000)
    throw new Error("Public library snapshot exceeds the safe cache size.");
  return packed;
}
export function unpackSnapshot<T>(value: string): T {
  return JSON.parse(
    gunzipSync(Buffer.from(value, "base64")).toString("utf8"),
  ) as T;
}

/** Serialize a worker's refreshes; a failed attempt never becomes cached data. */
export function createSnapshotLoader<T>(fetcher: () => Promise<T>) {
  let pending: Promise<T> | undefined;
  return function load(): Promise<T> {
    if (!pending)
      pending = fetcher().finally(() => {
        pending = undefined;
      });
    return pending;
  };
}

export function newestSnapshot<T extends { syncedAt: string }>(
  current: T | undefined,
  candidate: T,
): T {
  return current && current.syncedAt >= candidate.syncedAt
    ? current
    : candidate;
}
