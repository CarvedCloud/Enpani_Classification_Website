import { localCollectionRepository } from "@/lib/data/local/local-collection-repository";
import { catalogueRepository } from "@/lib/data/catalogue-repository";
import { renderSitemapXml, type SitemapEntry } from "@/lib/seo/metadata-routes";
import { absoluteSiteUrl } from "@/lib/site-config";
import { buildPrimaryTaxonomy } from "@/lib/taxonomy/primary-taxonomy";

export const revalidate = 3600;

export async function GET() {
  const homeUrl = absoluteSiteUrl("/");

  if (!homeUrl) {
    return new Response(renderSitemapXml([]), {
      headers: { "content-type": "application/xml; charset=utf-8" },
    });
  }

  const [catalogue, collections] = await Promise.all([
    catalogueRepository.getAll(),
    localCollectionRepository.getAll(),
  ]);
  const categories = buildPrimaryTaxonomy(catalogue);
  const entries: SitemapEntry[] = [
    { url: homeUrl, changeFrequency: "weekly", priority: 1 },
    {
      url: absoluteSiteUrl("/categories")!,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...categories.map((category) => ({
      url: absoluteSiteUrl(`/categories/${category.slug}`)!,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: absoluteSiteUrl("/collections")!,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...collections.map((collection) => ({
      url: absoluteSiteUrl(`/collections/${collection.slug}`)!,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...catalogue.map((audio) => ({
      url: absoluteSiteUrl(`/audio/${audio.slug}`)!,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return new Response(renderSitemapXml(entries), {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
}
