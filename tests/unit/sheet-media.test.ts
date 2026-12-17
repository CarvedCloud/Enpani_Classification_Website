import { describe, expect, it, vi } from "vitest";
import {
  readSheetMedia,
  publicMediaGroups,
  featuredMedia,
  locateMedia,
  mediaIntroduction,
} from "@/lib/videos/sheet-media";
import { publicLibraryProjection } from "@/lib/data/google/publication";
import { mediaHref } from "@/lib/videos/sheet-media";

const revised = [
  "Media Description",
  "Media Links",
  "Media Thumbnail",
  "Media Group",
  "Media Subgroup",
  "Related Content Link",
];
const intro = "https://www.youtube.com/shorts/abcdefghijk";
const photo = "https://example.com/photo.png";
const reel = "https://www.instagram.com/reel/AbC123/";
const row = (...values: string[]) => [...Array<string>(50).fill(""), ...values];
const main = [
  ["Special Category", "Special Reference"],
  ["Series (hidden), Other", "Series: 4.10, 4.10; Other: 09"],
  ["Series", "4.1\nThiruppavai 01"],
  ["Series, Other", "4.10, Thiruppavai 01"],
  ["Series", "4.10"],
];
const audios = [
  { sourceRow: 2, id: "one" },
  { sourceRow: 3, id: "two" },
  { sourceRow: 4, id: "ambiguous" },
  { sourceRow: 5, id: "three" },
];

describe("worksheet multimedia", () => {
  it("keeps About and the old intro route when the introduction moves into the library guides", () => {
    const data = readSheetMedia(
      [
        row(...revised),
        row(
          "First guide video (with a subtitle)",
          intro,
          "",
          "EnPani Audio Library",
          "Discover EnPani Audio Library",
        ),
        row(
          "A tutorial (featured)",
          reel,
          "",
          "EnPani Audio Library",
          "Discover EnPani Audio Library",
        ),
      ],
      [],
      [],
    );
    expect(
      mediaIntroduction(data.groups)?.assets.map(({ url }) => url),
    ).toEqual([intro]);
    expect(
      locateMedia(publicMediaGroups(data.groups), "library-introduction-vgps0s")
        ?.item.name,
    ).toBe("Discover EnPani Audio Library");
  });

  it("preserves a moved About introduction through an explicit AY and BD placement", () => {
    const data = readSheetMedia(
      [
        row(...revised),
        row(
          "Any legitimate title (introductory)",
          intro,
          "",
          "Guides",
          "Tutorials",
          "/about",
        ),
        row("Another tutorial (introductory)", reel, "", "Guides", "Tutorials"),
      ],
      [],
      [],
    );
    expect(
      mediaIntroduction(data.groups)?.assets.map(({ url }) => url),
    ).toEqual([intro]);
  });

  it("keeps AY promotion, description and visibility independent for each media row", () => {
    const data = readSheetMedia(
      [
        row(...revised),
        row(
          "Welcome (Tamil) [Start here] (introductory) (featured)",
          intro,
          "",
          "Series",
          "",
        ),
        row(
          "Private asset (featured) (hidden)",
          "https://example.org/private.png",
          "",
          "Series",
          "01 (sequential)",
        ),
        row(
          "Reflections [Second row]",
          "https://example.org/a,b.png, https://example.org/c.png",
          "",
          "Series",
          "01 (sequential)",
        ),
      ],
      [],
      [],
      vi.fn(),
    );
    const [series] = publicMediaGroups(data.groups);
    expect(series.assets[0]).toMatchObject({
      title: "Welcome",
      subtitle: "Tamil",
      description: "Start here",
      featured: true,
      introductory: true,
    });
    expect(series.subgroups[0].sequential).toBe(true);
    expect(series.subgroups[0].assets.map((asset) => asset.url)).toEqual([
      "https://example.org/a,b.png",
      "https://example.org/c.png",
    ]);
    expect(JSON.stringify(series)).not.toContain("Private asset");
    expect(JSON.stringify(series)).not.toContain("private.png");
  });

  it("applies primary priority only to the named reference, even when repeated", () => {
    const data = readSheetMedia(
      [
        row(...revised),
        row("", "", "", "Series", "01 (sequential)"),
        row("", "", "", "Series", "28 (sequential)"),
      ],
      [
        ["Special Category", "Special Reference"],
        [
          "Series (introductory)",
          "Series: 01, 01 (primary) (hidden); Series: 28 (featured)",
        ],
      ],
      [{ sourceRow: 2, id: "one" }],
      vi.fn(),
    );
    const [first, second] = publicMediaGroups(data.groups)[0].subgroups;
    expect(first.audioIds).toEqual(["one"]);
    expect(first.primaryAudioIds).toEqual(["one"]);
    expect(second.audioIds).toEqual(["one"]);
    expect(second.primaryAudioIds).toEqual([]);
  });

  it("resolves named related destinations, deduplicates URLs and skips unresolved links", () => {
    const audio = {
      id: "one",
      slug: "one",
      title: "One",
      mainCategory: "Dharma",
      subcategory: "Practice",
      tags: [],
      sources: [],
    };
    const media = readSheetMedia(
      [
        row(...revised),
        row(
          "Video",
          intro,
          "",
          "Series",
          "01",
          [
            "Category: Dharma",
            "Subcategory: Dharma > Practice",
            "Category: Missing",
            "Discourse, with introduction | https://example.org/a,b",
            "https://example.org/a,b",
            "https://example.net/plain",
            "Collection: A title, not an internal reference | https://example.net/talk",
            "Invalid scheme | javascript:alert(1)",
            "Not public | https://enpani-classification-website.vercel.app/private-preview",
            "Credentials | https://user@example.net/",
            "Not a full URL | https:example.net/incomplete",
            "Unsafe path | https://example.net/bad\\path",
          ].join("\n"),
        ),
      ],
      [],
      [],
      vi.fn(),
    );
    const projection = publicLibraryProjection({
      media,
      audios: [audio],
      videos: [],
      collections: [],
      featuredAudios: [],
    });
    const links = projection.media?.groups[0]?.subgroups[0]?.relatedTopics;
    expect(links?.map((link) => link.label)).toEqual([
      "Dharma",
      "Practice",
      "Discourse, with introduction",
      "example.net",
      "Collection: A title, not an internal reference",
    ]);
    expect(links?.[1]?.href).toMatch(
      /^\/categories\/dharma-\w+\?subcategory=practice-\w+$/,
    );
    expect(links?.[2]).toEqual({
      href: "https://example.org/a,b",
      label: "Discourse, with introduction",
    });
  });

  it("imports ordered assets and exact, unambiguous audio references", () => {
    const warn = vi.fn();
    const series = readSheetMedia(
      [
        row(...revised),
        row(
          "First (Subtitle) [Description]",
          `${photo}, ${intro}\n${reel}\nhttps://example.com/watch`,
          "",
          "Series",
          "4.10 (featured)",
          "/audio/1, /about",
        ),
        row("Second", "", "", "Series", "Thiruppavai 01"),
        row("Third", "", "", "Other", "09"),
      ],
      main,
      audios,
      warn,
    );
    const [first, second] = series.groups[0].subgroups;
    expect([first.title, first.subtitle, first.description]).toEqual([
      "First",
      "Subtitle",
      "Description",
    ]);
    expect(first.assets.map((item) => [item.kind, item.url])).toEqual([
      ["image", photo],
      ["youtube", intro],
      ["instagram", reel],
      ["external", "https://example.com/watch"],
    ]);
    expect(first.related).toEqual(["/audio/1", "/about"]);
    expect(first.audioIds).toEqual(["one", "three"]);
    expect(second.audioIds).toEqual(["two"]);
    expect(series.groups[1].subgroups[0].audioIds).toEqual(["one"]);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("Main Table row 4"),
    );
    const promoted = featuredMedia(publicMediaGroups(series.groups));
    expect(promoted.map(({ item }) => item.title)).toEqual(["First"]);
  });

  it("withholds conflicting parents and hidden children and keeps their identities through publication", () => {
    const build = (flag: string) =>
      readSheetMedia(
        [
          row(...revised),
          row("Public segment", intro, "", "Mixed", "One (featured)"),
          row("Other segment", photo, "", "Mixed (hidden)", "Two"),
          row(
            "Hidden segment",
            photo,
            "",
            "Visible (featured)",
            `Part ${flag}`,
          ),
          row(
            "Open segment",
            intro,
            "",
            "Visible (featured)",
            "Next (featured)",
          ),
        ],
        [],
        [],
        vi.fn(),
      );
    const before = build("(hidden) (featured)");
    const after = build("(featured)");
    const projected = publicMediaGroups(before.groups);
    expect(projected.map(({ title }) => title)).toEqual(["Visible"]);
    expect(projected[0].subgroups.map(({ title }) => title)).toEqual([
      "Open segment",
    ]);
    const path = [
      before.groups[1].slug,
      before.groups[1].subgroups[0].slug,
    ] as const;
    expect(locateMedia(projected, ...path)).toBeUndefined();
    expect(
      locateMedia(publicMediaGroups(after.groups), ...path)?.item.title,
    ).toBe("Hidden segment");
    expect(featuredMedia(projected).map(({ item }) => item.title)).toEqual([
      "Visible",
      "Open segment",
    ]);
  });

  it("reads related links in legacy BC and the deployed hybrid typo in BC without confusing the columns", () => {
    const legacy = readSheetMedia(
      [
        row(
          "Video Details",
          "Video Link",
          "Video Thumbnail",
          "Video Group",
          "Related Content Link",
        ),
        row(
          "Introduction",
          intro,
          "",
          "Library Introduction (featured)",
          "/about",
        ),
      ],
      [],
      [],
      vi.fn(),
    );
    const hybrid = readSheetMedia(
      [
        row(
          "Video Details",
          "Video Link",
          "Video Thumbnail",
          "Video Group",
          "Media Subrgroup",
          "Related Content Link",
        ),
        row(
          "Introduction",
          intro,
          "",
          "Guide",
          "Library Introduction",
          "/about",
        ),
      ],
      [],
      [],
      vi.fn(),
    );
    expect(legacy.modern).toBe(false);
    expect(legacy.groups[0].related).toEqual(["/about"]);
    expect(hybrid.modern).toBe(true);
    expect(hybrid.groups[0].subgroups[0].related).toEqual(["/about"]);
  });

  it("omits hidden media links and associations from the public projection", () => {
    const media = readSheetMedia(
      [
        row(...revised),
        row("First", photo, "", "Series", "4.10 (featured)"),
        row("Unpublished", reel, "", "Series", "Secret (hidden)"),
      ],
      main,
      audios,
      vi.fn(),
    );
    const [group] = media.groups;
    const [first, secret] = group.subgroups;
    first.related.push(mediaHref(group, secret), "/private-preview", "/about");
    const projection = publicLibraryProjection({
      media,
      videos: [],
      collections: [],
      audios: [],
      featuredAudios: [],
    });
    expect(projection.media?.groups[0].subgroups[0].related).toEqual([
      "/about",
    ]);
    expect(JSON.stringify(projection)).not.toContain("Unpublished");
    expect(JSON.stringify(projection)).not.toContain(reel);
    expect(projection.media?.groups[0].subgroups[0].audioIds).toEqual([
      "one",
      "three",
    ]);
  });

  it.each(["(hidden)", "(hidden", "(featured) (hidden)"])(
    "does not promote an unnamed private subgroup (%s) to public group content",
    (marker) => {
      const media = readSheetMedia(
        [
          row(...revised),
          row("A public title", photo, "", "Series", "Public"),
          row(
            "Private title",
            reel,
            "",
            "Series",
            marker,
            "https://example.org/private",
          ),
        ],
        [],
        [],
        vi.fn(),
      );
      const groups = publicMediaGroups(media.groups);
      expect(groups).toHaveLength(1);
      expect(groups[0].assets).toEqual([]);
      expect(JSON.stringify(groups)).not.toContain("Private title");
      expect(JSON.stringify(groups)).not.toContain(reel);
    },
  );
});
