import { it, expect } from "vitest";
import { buildLibraryNavigation } from "@/lib/navigation/library-navigation";
import type { EnpaniLibraryContent } from "@/lib/data/google/live-enpani-library";

it("builds ordered journeys, anchored parts, readable articles, and numeric arrivals from the same snapshot", () => {
  const audio = {
    id: "a",
    slug: "a",
    audioNumber: "3997",
    title: "Wisdom",
    translatedTitle: "தமிழ்",
    mainCategory: "Dharma",
    tags: [],
    sources: [],
    description: "Final",
  };
  const library = {
    audios: [audio],
    collections: [
      {
        id: "c",
        name: "Journey",
        slug: "journey",
        isNew: true,
        parts: [
          {
            id: "c:p",
            name: "Obstacles",
            collectionId: "c",
            sortOrder: 1,
            audioIds: ["a"],
          },
        ],
      },
    ],
    taxonomyOrdering: {
      mainCategories: ["Dharma"],
      subcategoriesByMainCategory: {},
    },
    featuredAudios: [],
    syncedAt: "2026-12-06T00:00:00Z",
    revision: "v1",
  } satisfies EnpaniLibraryContent;
  const menu = buildLibraryNavigation(library);
  expect(menu.map((m) => m.label)).toEqual([
    "Home",
    "Categories",
    "Collections",
    "Read & Reflect",
    "New Arrivals",
    "Glimpses of Wisdom",
    "About",
  ]);
  expect(menu[2]?.children?.[0]).toMatchObject({
    label: "Journey",
    badge: "NEW",
    children: [{ href: "/collections/journey#part-c:p" }],
  });
  expect(menu[3]?.children?.[0]?.children?.[0]?.href).toBe("/read-reflect/a");
  expect(menu[4]?.children?.[0]?.label).toBe("Enpani #3997 · Wisdom");
});
