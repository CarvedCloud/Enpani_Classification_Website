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
  return url.hostname === "docs.google.com" && url.pathname.endsWith("/export")
    ? Promise.resolve(workbook())
    : original(input, options);
};
