import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { renderSitemapXml, type SitemapEntry } from "@/lib/seo/metadata-routes";
import { absoluteSiteUrl } from "@/lib/site-config";
import { buildPrimaryTaxonomy } from "@/lib/taxonomy/primary-taxonomy";
import { isReadable } from "@/lib/reading/written-content";
import { mediaHref } from "@/lib/videos/sheet-media";

export const dynamic = "force-dynamic";

export async function GET() {
  const homeUrl = absoluteSiteUrl("/");

  if (!homeUrl) {
    return new Response(renderSitemapXml([]), {
      headers: { "content-type": "application/xml; charset=utf-8" },
    });
  }

  const {
    audios: catalogue,
    collections,
    media,
  } = await liveLibraryRepository.get();
  const categories = buildPrimaryTaxonomy(catalogue);
  const entries: SitemapEntry[] = [
    { url: homeUrl, changeFrequency: "weekly", priority: 1 },
    {
      url: absoluteSiteUrl("/read-reflect")!,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...catalogue.filter(isReadable).map((audio) => ({
      url: absoluteSiteUrl(`/read-reflect/${audio.slug}`)!,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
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
    {
      url: absoluteSiteUrl("/watch-discover")!,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...(media?.groups ?? []).flatMap((group) =>
      [group, ...group.subgroups].map((item) => ({
        url: absoluteSiteUrl(mediaHref(group, item))!,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ),
    ...catalogue.map((audio) => ({
      url: absoluteSiteUrl(`/audio/${audio.slug}`)!,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return new Response(renderSitemapXml(entries), {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
