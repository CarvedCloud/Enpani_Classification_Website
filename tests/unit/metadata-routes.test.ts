import { describe, expect, it } from "vitest";

import { renderRobotsText, renderSitemapXml } from "@/lib/seo/metadata-routes";

describe("metadata route output", () => {
  it("disallows crawling until the approved public origin exists", () => {
    expect(renderRobotsText({ shouldAllowIndexing: false })).toBe(
      "User-agent: *\nDisallow: /\n",
    );
  });

  it("renders only intended public routes and escapes sitemap URLs", () => {
    const sitemap = renderSitemapXml([
      {
        url: "https://library.example.org/audio/a?language=Tamil&source=main",
        changeFrequency: "monthly",
        priority: 0.6,
      },
    ]);

    expect(sitemap).toContain("language=Tamil&amp;source=main");
    expect(sitemap).toContain("<priority>0.6</priority>");
    expect(sitemap).not.toContain("Volunteer Name");
  });
});
