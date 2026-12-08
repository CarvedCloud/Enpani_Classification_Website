import { expect, it } from "vitest";
import { buildLiveCollections } from "@/lib/collections/live-collections";
import { publicLibraryProjection } from "@/lib/data/google/publication";
import {
  readSheetVideos,
  groupVideos,
  introductionVideo,
} from "@/lib/videos/sheet-videos";
import type { PublicAudio } from "@/lib/domain/audio";

const audio: PublicAudio = {
  id: "a",
  slug: "a",
  title: "Public audio",
  sources: [],
  tags: [],
  collectionMemberships: [
    {
      collectionName: "Journey (Subtitle) (NEW)",
      partName: "Part",
      partOrder: "1.1",
    },
  ],
};
const journeys = (status: string, audios: PublicAudio[] = [audio]) =>
  buildLiveCollections(
    [{ name: `1. Journey (Subtitle)${status}`, part: "1. Part" }],
    audios,
  );

it("assigns status precedence without changing identity or the mapped media-less entry", () => {
  for (const [flag, status] of [
    [" (new)", "new"],
    [" (ongoing)", "ongoing"],
    ["", "regular"],
    [" (NEW) (hidden)", "hidden"],
    [" (new) (ongoing)", "hidden"],
    [" (hidden", "hidden"],
    [" [hidden]", "hidden"],
  ]) {
    const [journey] = journeys(flag!);
    expect(journey).toMatchObject({
      name: "Journey",
      subtitle: "Subtitle",
      status,
      slug: journeys("")[0]!.slug,
      parts: [{ audioIds: ["a"] }],
    });
  }
  expect(journeys(" (new)", [])[0]?.status).toBe("coming-soon");
  expect(journeys(" (ongoing)", [])[0]?.status).toBe("coming-soon");
  expect(journeys(" (hidden)", [])[0]?.status).toBe("hidden");
});

it("keeps publication transitions consistent across projected search input and homepage eligibility", () => {
  const sequence = [
    [" (hidden)", [audio], "hidden"],
    [" (new)", [audio], "new"],
    [" (hidden)", [audio], "hidden"],
    [" (ongoing)", [audio], "ongoing"],
    ["", [], "coming-soon"],
    [" (ongoing)", [audio], "ongoing"],
    [" (new)", [audio], "new"],
    ["", [audio], "regular"],
    [" (hidden)", [audio], "hidden"],
  ] as const;
  for (const [flags, mapped, status] of sequence) {
    const collections = journeys(flags, [...mapped]);
    const projection = publicLibraryProjection({
      collections,
      audios: [audio],
      featuredAudios: [],
      videos: [],
    });
    expect(collections[0]?.status).toBe(status);
    expect(projection.collections.length).toBe(status === "hidden" ? 0 : 1);
    expect(projection.collections.filter((c) => c.isNew).length).toBe(
      status === "new" ? 1 : 0,
    );
    expect(projection.audios[0]?.collectionMemberships?.length).toBe(
      status === "hidden" ? 0 : 1,
    );
  }
});

it("filters private associations, videos and links without hiding public audio", () => {
  const [hidden] = journeys(" (hidden)");
  const videos = readSheetVideos(
    videoRows([
      [
        "Public (Subtitle) [Description]",
        "https://youtu.be/aaaaaaaaaaa",
        "",
        "Group (featured)",
        `/collections/${hidden!.slug}#part-id`,
      ],
      [
        "Private",
        "https://youtu.be/bbbbbbbbbbb",
        "",
        "Group (featured) (hidden)",
        "",
      ],
    ]),
  );
  const output = publicLibraryProjection({
    audios: [audio],
    collections: [hidden!],
    videos,
    featuredAudios: [{ id: "f", audio, youtubeUrl: "" }],
  });
  expect(output.collections).toEqual([]);
  expect(output.audios[0]?.collectionMemberships).toEqual([]);
  expect(output.featuredAudios[0]?.audio.collectionMemberships).toEqual([]);
  expect(output.videos).toHaveLength(1);
  expect(output.videos[0]?.related).toBeUndefined();
  expect(JSON.stringify(output)).not.toContain("bbbbbbbbbbb");
});

function videoRows(records: string[][]) {
  const gap = Array<string>(50).fill("");
  return [
    [
      ...gap,
      "Video Details",
      "Video Link",
      "Video Thumbnail",
      "Video Group",
      "Related Content Link",
    ],
    ...records.map((row) => [...gap, ...row]),
  ];
}

it("reads row 2 and later, groups in sheet order and leaves the introduction after demotion", () => {
  const rows = videoRows([
    [
      "Intro (With (nested) detail) [description]",
      "https://www.youtube.com/shorts/aaaaaaaaaaa",
      "",
      "Library Introduction",
      "",
    ],
    [],
    [
      "Clip",
      "https://example.com/movie.mp4",
      "https://example.com/thumb.png",
      "Festival (featured)",
      "/categories/a",
    ],
    ["Bad", "javascript:alert(1)", "", "Festival", ""],
    ["Other", "https://vimeo.com/123456", "", "Festival", ""],
  ]);
  const videos = readSheetVideos(rows);
  expect(videos.map((v) => v.title)).toEqual(["Intro", "Clip", "Other"]);
  expect(introductionVideo(videos)).toMatchObject({
    subtitle: "With (nested) detail",
    description: "description",
    video: { portrait: true },
    featured: false,
  });
  expect(videos[1]).toMatchObject({
    thumbnail: "https://example.com/thumb.png",
    video: { kind: "mp4" },
  });
  expect(groupVideos(videos).map((g) => [g.name, g.videos.length])).toEqual([
    ["Library Introduction", 1],
    ["Festival", 2],
  ]);
});
