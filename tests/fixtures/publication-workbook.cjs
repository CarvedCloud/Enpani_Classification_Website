// Opt-in Node preload for a disposable local server. It never contacts Sheets.
/* eslint-disable @typescript-eslint/no-require-imports -- Node --require fixture. */
const { zipSync, strToU8 } = require("fflate");
const original = globalThis.fetch;
const [title, journey, active, empty] = [
  "Private journey fixture",
  "Open journey fixture",
  "Ongoing journey fixture",
  "Empty journey fixture",
];
const field = process.env.ENPANI_FIXTURE_TRANSITION_FILE;
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const xml = (rows) =>
  "<worksheet><sheetData>" +
  rows
    .map(
      (row, i) =>
        '<row r="' +
        (i + 1) +
        '">' +
        Object.entries(row)
          .filter(([, value]) => value)
          .map(
            ([column, value]) =>
              '<c r="' +
              column +
              (i + 1) +
              '" t="inlineStr"><is><t>' +
              escape(value) +
              "</t></is></c>",
          )
          .join("") +
        "</row>",
    )
    .join("") +
  "</sheetData></worksheet>";
function workbook() {
  const stage = field
    ? require("node:fs").readFileSync(field, "utf8").trim()
    : "";
  if (stage === "fail")
    return new Response("Test source failure", { status: 503 });
  const changed = stage === "publish";
  const modern = process.env.ENPANI_MEDIA_FIXTURE === "1";
  const audios = [
    {
      A: "EnPani #",
      B: "Title",
      C: "Main Category",
      D: "Subcategory",
      E: "Collection Name",
      F: "Collection Part",
      G: "Collection Part Order",
      H: "Audio link",
      I: "Description",
    },
    {
      A: "4011",
      B: "Fixture Dharma teaching",
      C: "Dharma",
      D: "Practice",
      E: title,
      F: "Practice",
      G: "1_10",
      H: "https://media.example.org/one.mp3",
      I: "A public fixture summary.",
    },
    {
      A: "4009",
      B: "Fixture Dharma reflection",
      C: "Dharma",
      D: "Practice",
      E: title,
      F: "Practice",
      G: "1.9",
    },
    {
      A: "4008",
      B: "Open audio fixture",
      C: "Dharma",
      D: "Practice",
      E: journey,
      F: "First",
      G: "1",
      H: "https://media.example.org/open.mp3",
    },
    {
      A: "4007",
      B: "Ongoing audio fixture",
      C: "Dharma",
      D: "Practice",
      E: active,
      F: "First",
      G: "1",
    },
  ];
  const headings = [
    {
      A: "Subcategories - Named ranges",
      B: "Topics",
      AI: "Collection Name",
      AJ: "Collection Parts",
      AY: "Video Details",
      AZ: "Video Link",
      BA: "Video Thumbnail",
      BB: "Video Group",
      BC: "Related Content Link",
    },
    {
      A: "Main Category",
      B: "Dharma",
      AI: title + " (Read-only review)" + (changed ? " (new)" : " (hidden)"),
      AJ: "1. Practice",
      AY: "Fixture introduction (Subtitle) [About this video]",
      AZ: "https://youtu.be/AAAAAAAAAAA",
      BB: "Library Introduction" + (changed ? "" : " (featured)"),
    },
    {
      A: "Dharma",
      B: "Practice",
      AJ: "2. Future part",
      AY: "Secret fixture video",
      AZ: "https://www.youtube.com/shorts/BBBBBBBBBBB",
      BB: "Festival (hidden)" + (changed ? "" : " (featured)"),
    },
    {
      AI: journey + " (new)",
      AJ: "1. First",
      AY: "Portrait fixture video",
      AZ: "https://www.youtube.com/shorts/CCCCCCCCCCC",
      BA: "https://media.example.org/broken.png",
      BB: "Festival (featured)",
      BC: "/private-preview",
    },
    {
      AI: active + " (Long subtitle for the journey menu) (ongoing)",
      AJ: "1. First",
      AY: "MP4 fixture video",
      AZ: "https://media.example.org/clip.mp4",
      BB: "Festival",
      BC: "/categories",
    },
    { AI: empty, AJ: "1. Planned" },
    { AI: "Empty hidden fixture (hidden)", AJ: "1. Planned" },
  ];
  if (changed) headings[2].BB = "Festival (featured)";
  if (modern) {
    Object.assign(audios[0], { K: "Special Category", L: "Special Reference" });
    Object.assign(audios[1], {
      K: "Festival (hidden), Evenings",
      L: "Festival: 4.10, 4.10 (primary); Evenings: 09",
    });
    Object.assign(audios[2], { K: "Festival", L: "4.10, Third" });
    Object.assign(audios[3], { K: "Festival, Archive", L: "Third" });
    Object.assign(audios[4], {
      K: "Margazhi with Andal",
      L: "Thiruppavai 01 (primary), Thiruppavai 02",
    });
    if (changed)
      audios.push({
        A: "4018",
        B: "Newly mapped fixture episode",
        C: "Dharma",
        D: "Practice",
        K: "Festival",
        L: "Third",
      });
    for (const heading of headings) {
      for (const field of ["AY", "AZ", "BA", "BB", "BC"]) delete heading[field];
    }
    Object.assign(headings[0], {
      AY: "Media Description",
      AZ: "Media Links",
      BA: "Media Thumbnail",
      BB: "Media Group",
      BC: "Media Subgroup",
      BD: "Related Content Link",
    });
    Object.assign(headings[1], {
      AY: "Fixture introduction (Subtitle) [About this video]",
      AZ: "https://youtu.be/AAAAAAAAAAA",
      BB: "Guide",
      BC: "Library Introduction",
    });
    const first = {
      AY: "First festival (Two formats) [First-public fixture description]",
      AZ: "https://media.example.org/one.png, https://www.youtube.com/shorts/CCCCCCCCCCC\nhttps://www.instagram.com/reel/AbC123/\nhttps://media.example.org/two.png\nhttps://media.example.org/open",
      BA: "https://media.example.org/broken.png",
      BB: "Festival",
      BC: "4.10 (sequential)" + (changed ? "" : " (featured)"),
      BD: "Category: Dharma\nSubcategory: Dharma > Practice\nSwami's discourse, an introduction | https://example.com/discourse\nhttps://example.com/discourse\nhttps://example.org/listen\njavascript:noop\n/private-preview",
    };
    const second = {
      AY: "Secret part title",
      AZ: "https://media.example.org/secret.mp4",
      BB: "Festival",
      BC: "Second (hidden)",
    };
    const third = {
      AY: "Third festival" + (changed ? " [Updated description]" : ""),
      AZ: "https://media.example.org/clip.mp4",
      BB: "Festival",
      BC: changed ? "Third (featured)" : "Third",
    };
    headings.push(
      ...(changed ? [third, second, first] : [first, second, third]),
      {
        AY:
          "Festival welcome" +
          (changed ? " (introductory)" : " (featured) (introductory)"),
        AZ: "https://youtu.be/EEEEEEEEEEE",
        BB: "Festival",
      },
      {
        AY: "Forbidden media fixture (featured) (hidden)",
        AZ: "https://media.example.org/forbidden.png",
        BB: "Festival",
        BC: first.BC,
      },
      {
        AY: "Unpublished root",
        AZ: "https://media.example.org/top-secret.png",
        BB: "Archive (hidden)",
        BC: "Secret Topic (featured)",
      },
      {
        AY: "Solo video",
        AZ: "https://youtu.be/DDDDDDDDDDD",
        BB: "Solo Series (featured)",
      },
      {
        AY: "Evening fixture",
        AZ: "https://media.example.org/one.png",
        BB: "Evenings",
        BC: "09",
      },
      {
        AY: "Introduction fixture (introductory)",
        AZ: "https://www.youtube.com/watch?v=jb6QFHVHSok&utm_source=fixture",
        BB: "Margazhi with Andal",
        BC: "Welcome",
      },
      {
        AY: "Traditions fixture",
        AZ: "https://media.example.org/one.png",
        BB: "Margazhi with Andal",
        BC: "Traditions",
      },
      {
        AY: "Traditions welcome [A unique introduction summary] (introductory)",
        AZ: "https://youtu.be/IIIIIIIIIII",
        BB: "Margazhi with Andal",
        BC: "Traditions",
      },
      {
        AY: "Thiruppavai 01 Part 1",
        AZ: "https://youtu.be/GGGGGGGGGGG",
        BB: "Margazhi with Andal",
        BC: "Thiruppavai 01 (sequential)",
      },
      {
        AY: "Thiruppavai 01 Part 2",
        AZ: "https://youtu.be/HHHHHHHHHHH",
        BB: "Margazhi with Andal",
        BC: "Thiruppavai 01 (sequential)",
      },
      { BB: "Margazhi with Andal", BC: "Thiruppavai 02 (hidden) (sequential)" },
    );
  }
  return new Response(
    zipSync({
      "xl/workbook.xml": strToU8(
        '<workbook><sheets><sheet name="Main Table" r:id="r1"/><sheet name="Group Headings" r:id="r2"/></sheets></workbook>',
      ),
      "xl/_rels/workbook.xml.rels": strToU8(
        '<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Target="worksheets/sheet2.xml"/></Relationships>',
      ),
      "xl/worksheets/sheet1.xml": strToU8(xml(audios)),
      "xl/worksheets/sheet2.xml": strToU8(xml(headings)),
    }),
  );
}
globalThis.fetch = (input, options) => {
  const url = new URL(
    typeof input === "string" || input instanceof URL ? input : input.url,
  );
  if (url.origin === "https://www.youtube.com" && url.pathname === "/oembed") {
    return Promise.resolve(Response.json(
      url.searchParams.get("url") === "https://www.youtube.com/shorts/jb6QFHVHSok"
        ? { width: 113, height: 200 }
        : { width: 200, height: 113 },
    ));
  }
  return url.hostname === "docs.google.com" && url.pathname.endsWith("/export")
    ? Promise.resolve(workbook())
    : original(input, options);
};
