import { expect, it } from "vitest";
import { parseAnswer } from "../src/assistant/markdown";
it("groups headings, paragraphs and both list types without giant whitespace gaps", () => {
  expect(
    parseAnswer("## 思路\n\n先观察。\n\n- 字符串\n- 变量\n\n1. 定义\n2. 输出"),
  ).toEqual([
    { kind: "heading", text: "思路", level: 2 },
    { kind: "paragraph", text: "先观察。" },
    { kind: "list", ordered: false, items: ["字符串", "变量"] },
    { kind: "list", ordered: true, items: ["定义", "输出"] },
  ]);
});
it("keeps multiline and unfinished code fences intact, including short inner fences", () => {
  expect(parseAnswer('```python\nprint("hi")\n```')[0]).toEqual({
    kind: "code",
    language: "python",
    code: 'print("hi")',
  });
  expect(parseAnswer("````js\n```\ncode\n````")[0]).toMatchObject({
    kind: "code",
    code: "```\ncode",
  });
  expect(parseAnswer("~~~sql\nselect 1;")[0]).toMatchObject({
    kind: "code",
    language: "sql",
    code: "select 1;",
  });
});
it("supports text comparison tables, escaped pipes and quotations", () => {
  expect(
    parseAnswer("| 写法 | 意义 |\n|---|---|\n| `a|b` | a\\|b |\n\n> 注意边界"),
  ).toEqual([
    { kind: "table", headers: ["写法", "意义"], rows: [["`a|b`", "a|b"]] },
    { kind: "quote", text: "注意边界" },
  ]);
});
it("leaves scripts, links and images as inert text", () => {
  expect(
    parseAnswer("<img src=x onerror=alert(1)>\n[click](javascript:alert(1))"),
  ).toEqual([
    {
      kind: "paragraph",
      text: "<img src=x onerror=alert(1)>\n[click](javascript:alert(1))",
    },
  ]);
});
