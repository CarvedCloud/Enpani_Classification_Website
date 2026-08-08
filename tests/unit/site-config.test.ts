import { describe, expect, it } from "vitest";

import { getSiteUrl } from "@/lib/site-config";

describe("public site URL", () => {
  it("leaves canonical metadata inactive until a public origin is configured", () => {
    expect(getSiteUrl({})).toBeUndefined();
  });

  it("accepts a root http(s) public origin", () => {
    expect(
      getSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://library.example.org/" })
        ?.href,
    ).toBe("https://library.example.org/");
  });

  it("rejects malformed, non-http, and path-based public origins", () => {
    expect(() => getSiteUrl({ NEXT_PUBLIC_SITE_URL: "not a URL" })).toThrow(
      "valid absolute URL",
    );
    expect(() =>
      getSiteUrl({ NEXT_PUBLIC_SITE_URL: "ftp://library.example.org" }),
    ).toThrow("must use http(s)");
    expect(() =>
      getSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://library.example.org/enpani",
      }),
    ).toThrow("site origin only");
  });
});
