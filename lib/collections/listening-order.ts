/** Spreadsheet part/item identifiers are integer sequences, never decimals. */
export function listeningOrder(value?: string): number[] | undefined {
  const text = value?.trim();
  if (!text || !/^\d+(?:[._]\d+)*$/.test(text)) return;
  const tuple = text.split(/[._]/).map(Number);
  return tuple.every(Number.isSafeInteger) ? tuple : undefined;
}

export function compareListeningOrder(a?: string, b?: string): number {
  const left = listeningOrder(a);
  const right = listeningOrder(b);
  if (!left || !right) return left ? -1 : right ? 1 : 0;
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference) return difference;
  }
  return 0;
}
