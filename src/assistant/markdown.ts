export type AnswerBlock =
  | { kind: "paragraph" | "quote"; text: string }
  | { kind: "heading"; text: string; level: number }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "table"; headers: string[]; rows: string[][] }
  | { kind: "code"; language: string; code: string };

/** Split pipes outside inline code; escaped pipes stay inside their cell. */
function cells(line: string) {
  const parts: string[] = [];
  let value = "",
    inCode = false;
  const row = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < row.length; i++) {
    if (row[i] === "\\" && row[i + 1] === "|") {
      value += "|";
      i++;
    } else if (row[i] === "`") {
      inCode = !inCode;
      value += row[i];
    } else if (row[i] === "|" && !inCode) {
      parts.push(value.trim());
      value = "";
    } else value += row[i];
  }
  parts.push(value.trim());
  return parts;
}
const listItem = /^\s*(?:([-*+])|\d+[.)])\s+(.+)$/;
const fence = /^\s{0,3}(`{3,}|~{3,})(.*)$/;
/** A small text-only Markdown grammar. HTML, images and active links remain literal text. */
export function parseAnswer(text: string): AnswerBlock[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: AnswerBlock[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const opening = line.match(fence);
    if (opening) {
      const delimiter = opening[1],
        content: string[] = [];
      const language = opening[2].trim();
      i++;
      while (
        i < lines.length &&
        !new RegExp(
          "^\\s{0,3}" + delimiter[0] + "{" + delimiter.length + ",}\\s*$",
        ).test(lines[i])
      )
        content.push(lines[i++]);
      if (i < lines.length) i++;
      blocks.push({
        kind: "code",
        language: /^[\w+#.-]{1,30}$/.test(language) ? language : "code",
        code: content.join("\n"),
      });
      continue;
    }
    const heading = line.match(/^\s{0,3}(#{1,4})\s+(.+?)\s*#*$/);
    if (heading) {
      blocks.push({
        kind: "heading",
        level: heading[1].length,
        text: heading[2],
      });
      i++;
      continue;
    }
    const item = line.match(listItem);
    if (item) {
      const ordered = !item[1],
        items: string[] = [];
      while (i < lines.length) {
        const next = lines[i].match(listItem);
        if (!next || !next[1] !== ordered) break;
        items.push(next[2]);
        i++;
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i]))
        quote.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push({ kind: "quote", text: quote.join("\n") });
      continue;
    }
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      cells(lines[i + 1]).every((cell) => /^:?-{3,}:?$/.test(cell))
    ) {
      const headers = cells(line),
        rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].includes("|") && lines[i].trim())
        rows.push(cells(lines[i++]));
      blocks.push({ kind: "table", headers, rows });
      continue;
    }
    const paragraph = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !fence.test(lines[i]) &&
      !listItem.test(lines[i]) &&
      !/^\s{0,3}(#{1,4}\s|>)/.test(lines[i])
    ) {
      if (
        lines[i].includes("|") &&
        i + 1 < lines.length &&
        cells(lines[i + 1]).every((cell) => /^:?-{3,}:?$/.test(cell))
      )
        break;
      paragraph.push(lines[i++]);
    }
    blocks.push({ kind: "paragraph", text: paragraph.join("\n") });
  }
  return blocks;
}
