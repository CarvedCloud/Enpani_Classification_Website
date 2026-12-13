import "server-only";
import { unzipSync, strFromU8 } from "fflate";
import { XMLParser } from "fast-xml-parser";
import type { GoogleSheetValues } from "@/lib/data/mappers/google-sheet-values";

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  trimValues: false,
  isArray: (name) =>
    ["sheet", "Relationship", "si", "r", "row", "c"].includes(name),
});
type XmlText = string | { "#text"?: string };
function text(value?: XmlText): string {
  return typeof value === "string" ? value : (value?.["#text"] ?? "");
}
function richText(value?: { t?: XmlText; r?: { t?: XmlText }[] }): string {
  return value?.r ? value.r.map((r) => text(r.t)).join("") : text(value?.t);
}

/** One export contains both worksheets at the same source revision. No type inference. */
export function parseLibraryWorkbook(bytes: Uint8Array): {
  mainTable: GoogleSheetValues;
  groupHeadings: GoogleSheetValues;
} {
  const files = unzipSync(bytes, {
    filter: (file) =>
      file.name.startsWith("xl/") &&
      (file.name.endsWith(".xml") || file.name.endsWith(".rels")) &&
      file.originalSize < 32 * 1024 * 1024,
  });
  function xml(path: string) {
    if (!files[path]) throw new Error(`Missing workbook member: ${path}`);
    return parser.parse(strFromU8(files[path]));
  }
  const strings: string[] = files["xl/sharedStrings.xml"]
    ? (xml("xl/sharedStrings.xml").sst?.si ?? []).map(richText)
    : [];
  const sheets = xml("xl/workbook.xml").workbook?.sheets?.sheet ?? [];
  const relationships =
    xml("xl/_rels/workbook.xml.rels").Relationships?.Relationship ?? [];
  function values(name: string): GoogleSheetValues {
    const sheet = sheets.find(
      (s: Record<string, string>) => s["@_name"] === name,
    );
    const relationship = relationships.find(
      (r: Record<string, string>) => r["@_Id"] === sheet?.["@_r:id"],
    );
    if (!relationship) throw new Error(`Missing worksheet: ${name}`);
    const target = relationship["@_Target"] as string;
    const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
    const rows: string[][] = [];
    for (const row of xml(path).worksheet?.sheetData?.row ?? []) {
      const index = Number(row["@_r"]) - 1;
      if (!Number.isSafeInteger(index) || index < 0 || index > 100000)
        throw new Error("Invalid workbook row.");
      const result: string[] = [];
      for (const c of row.c ?? []) {
        const letters = String(c["@_r"]).match(/^[A-Z]+/)?.[0];
        if (!letters) throw new Error("Missing workbook cell reference.");
        const column =
          [...letters].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1;
        if (column > 1024) throw new Error("Unexpected workbook column.");
        while (result.length <= column) result.push("");
        const value = text(c.v);
        const heading = rows[0]?.[column]?.trim().toLowerCase();
        const preserveReference =
          name === "Main Table"
            ? heading === "special category" || heading === "special reference"
            : heading === "media subgroup" || heading === "media subrgroup";
        result[column] =
          c["@_t"] === "s"
            ? (strings[Number(c.v)] ?? "")
            : c["@_t"] === "inlineStr"
              ? richText(c.is)
              : !preserveReference &&
                  (!c["@_t"] || c["@_t"] === "n") &&
                  value !== "" &&
                  Number.isFinite(Number(value))
                ? String(Number(value))
                : value;
      }
      while (rows.length < index) rows.push([]);
      rows[index] = result;
    }
    if (!rows.length) throw new Error(`Empty worksheet: ${name}`);
    return rows;
  }
  return {
    mainTable: values("Main Table"),
    groupHeadings: values("Group Headings"),
  };
}
