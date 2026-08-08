import { absoluteSiteUrl, isPublicSiteConfigured } from "@/lib/site-config";
import { renderRobotsText } from "@/lib/seo/metadata-routes";

export const revalidate = false;

export async function GET() {
  return new Response(
    renderRobotsText({
      shouldAllowIndexing: isPublicSiteConfigured,
      sitemapUrl: absoluteSiteUrl("/sitemap.xml"),
    }),
    { headers: { "content-type": "text/plain; charset=utf-8" } },
  );
}
