/** Strip recognized trailing flags only. A damaged recognized suffix fails shut. */
export function takeStatusFlags<F extends string>(
  value: string,
  allowed: readonly F[],
) {
  let text = value.trim();
  const found = new Set<F>();
  let malformed = false;
  const suffix = new RegExp(
    "([\\[(])\\s*(" + allowed.join("|") + ")\\s*([\\])])?$",
    "i",
  );
  for (let match = suffix.exec(text); match; match = suffix.exec(text)) {
    const flag = match[2]!.toLowerCase() as F;
    malformed ||= match[1] !== "(" || match[3] !== ")";
    found.add(flag);
    text = text.slice(0, match.index).trimEnd();
  }
  return { text, flags: found, malformed, issue: malformed || found.size > 1 };
}

/** Split a balanced trailing group without changing interior punctuation. */
export function takeTrailingGroup(
  value: string,
  open: string,
  close: string,
): [string, string?] {
  if (!value.endsWith(close)) return [value];
  let depth = 0;
  for (let i = value.length - 1; i >= 0; i--) {
    if (value[i] === close) depth++;
    if (value[i] === open && --depth === 0 && i > 0)
      return [
        value.slice(0, i).trimEnd(),
        value.slice(i + 1, -1).trim() || undefined,
      ];
  }
  return [value];
}
