export type SitemapEntry = {
  url: string;
  changeFrequency: "monthly" | "weekly";
  priority: number;
};

function escapeXml(value: string): string {
  return value.replace(/[<>&'\"]/g, (character) => {
    const entities: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "'": "&apos;",
      '"': "&quot;",
    };

    return entities[character]!;
  });
}

export function renderRobotsText(options: {
  shouldAllowIndexing: boolean;
  sitemapUrl?: string;
}): string {
  if (!options.shouldAllowIndexing) {
    return "User-agent: *\nDisallow: /\n";
  }

  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /search",
    options.sitemapUrl ? `Sitemap: ${options.sitemapUrl}` : undefined,
    "",
  ]
    .filter((line): line is string => line !== undefined)
    .join("\n");
}

export function renderSitemapXml(entries: readonly SitemapEntry[]): string {
  const urls = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.url)}</loc>\n    <changefreq>${entry.changeFrequency}</changefreq>\n    <priority>${entry.priority.toFixed(1)}</priority>\n  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls ? `\n${urls}\n` : ""}</urlset>\n`;
}
