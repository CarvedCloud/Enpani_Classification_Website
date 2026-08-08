import { timingSafeEqual } from "node:crypto";

export function isValidRevalidationSecret(
  providedSecret: string | null,
  expectedSecret = process.env.REVALIDATION_SECRET,
): boolean {
  if (!providedSecret || !expectedSecret) return false;

  const provided = Buffer.from(providedSecret);
  const expected = Buffer.from(expectedSecret);

  return (
    provided.byteLength === expected.byteLength &&
    timingSafeEqual(provided, expected)
  );
}
