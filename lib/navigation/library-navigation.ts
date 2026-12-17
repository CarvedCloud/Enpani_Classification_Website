import type { EnpaniLibraryContent } from "@/lib/data/google/live-enpani-library";
import { buildPrimaryTaxonomy } from "@/lib/taxonomy/primary-taxonomy";
import { getNewArrivals } from "@/lib/catalogue/new-arrivals";
import { isReadable } from "@/lib/reading/written-content";
import { journeyBadge } from "@/lib/collections/journey-status";
import { groupIsNew, itemIsNew, mediaHref } from "@/lib/videos/sheet-media";
import { mediaLabels } from "@/lib/videos/media-labels";

export type NavigationItem = {
  id: string;
  label: string;
  href: string;
  isNew?: boolean;
  badge?: string;
  subtitle?: string;
  children?: NavigationItem[];
};

export function buildLibraryNavigation(
  library: EnpaniLibraryContent,
): NavigationItem[] {
  const categories = buildPrimaryTaxonomy(
    library.audios,
    library.taxonomyOrdering,
  );
  const readable = library.audios.filter(isReadable);
  const mediaGroups = library.media?.groups ?? [];
  const title = (a: (typeof readable)[number]) =>
    !/[a-z]/i.test(a.title) &&
    a.translatedTitle &&
    /[a-z]/i.test(a.translatedTitle)
      ? a.translatedTitle
      : a.title;
  const article = (a: (typeof readable)[number]): NavigationItem => ({
    id: a.id,
    label: `${a.audioNumber ? `Enpani #${a.audioNumber} · ` : ""}${title(a)}`,
    href: `/read-reflect/${a.slug}`,
  });
  const readingCategories = categories.flatMap((c) => {
    const items = readable.filter((a) => a.mainCategory === c.name);
    return items.length
      ? [
          {
            id: c.slug,
            label: c.name,
            href: `/read-reflect?mainCategory=${encodeURIComponent(c.name)}`,
            children: items.map(article),
          },
        ]
      : [];
  });
  return [
    { id: "home", label: "Home", href: "/" },
    {
      id: "categories",
      label: "Categories",
      href: "/categories",
      children: categories.map((c) => ({
        id: c.slug,
        label: c.name,
        href: `/categories/${c.slug}`,
        children: c.subcategories.map((s) => ({
          id: s.slug,
          label: s.name,
          href: `/categories/${c.slug}?subcategory=${encodeURIComponent(s.slug)}`,
        })),
      })),
    },
    {
      id: "collections",
      label: "Collections",
      href: "/collections",
      children: library.collections.map((c) => ({
        id: c.id,
        label: c.name,
        href: `/collections/${c.slug}`,
        badge: journeyBadge[c.status ?? (c.isNew ? "new" : "regular")],
        subtitle: c.subtitle,
        children: c.parts.map((p) => ({
          id: p.id,
          label: `${p.sortOrder}. ${p.name}`,
          href: `/collections/${c.slug}#part-${p.id}`,
        })),
      })),
    },
    {
      id: "read-reflect",
      label: "Read & Reflect",
      href: "/read-reflect",
      children: [
        ...readingCategories,
        ...readable
          .filter(
            (a) =>
              !a.mainCategory ||
              !categories.some((c) => c.name === a.mainCategory),
          )
          .map(article),
      ],
    },
    {
      id: "new-arrivals",
      label: "New Arrivals",
      href: "/new-arrivals",
      children: getNewArrivals(library.audios).map((a) => ({
        id: a.id,
        label: `Enpani #${a.audioNumber} · ${title(a)}`,
        href: `/audio/${a.slug}`,
      })),
    },
    {
      id: "watch-discover",
      label: mediaLabels.directory,
      href: "/watch-discover",
      children: mediaGroups.length
        ? mediaGroups.map((group) => ({
            id: group.slug,
            label: group.name,
            href: mediaHref(group),
            subtitle: group.subtitle,
            isNew: groupIsNew(group),
            children: group.subgroups.map((item) => ({
              id: item.slug,
              label: item.name,
              href: mediaHref(group, item),
              isNew: itemIsNew(item),
            })),
          }))
        : undefined,
    },
    { id: "about", label: "About", href: "/about" },
  ];
}
