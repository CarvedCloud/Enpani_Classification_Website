import { describe, expect, it } from "vitest";

import { isValidRevalidationSecret } from "@/lib/data/google/revalidation-auth";

describe("revalidation authentication", () => {
  it("requires an exact configured bearer secret", () => {
    expect(isValidRevalidationSecret("correct", "correct")).toBe(true);
    expect(isValidRevalidationSecret("incorrect", "correct")).toBe(false);
    expect(isValidRevalidationSecret(null, "correct")).toBe(false);
    expect(isValidRevalidationSecret("correct", undefined)).toBe(false);
  });
});
