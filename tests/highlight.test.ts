import { expect, it } from "vitest";
import { codeLanguage, highlightCode } from "../src/components/highlight";
it("loads explicit grammars for all routes and common web project files", async () => {
  const cases: Record<string, string> = {
    python: 'print("hi")',
    php: '<?php echo "hi";',
    javascript: 'const x = "hi";',
    csharp: 'var x = "hi";',
    c: "int x = 3;",
    cpp: "auto x = 3;",
    java: "int x = 3;",
    vb: "Dim x As Integer = 3",
    r: "x <- 3",
    sql: "SELECT 3;",
    rust: "let x = 3;",
    three: "const mesh = new THREE.Mesh();",
    html: '<button class="x">go</button>',
    css: "body { color: red; }",
    json: '{"x":3}',
    shell: 'echo "hi"',
    typescript: "const x: number = 3;",
    ps1: 'Write-Output "hi"',
  };
  for (const [language, code] of Object.entries(cases))
    expect(await highlightCode(code, language), language).toContain(
      'class="hljs-',
    );
});
it("escapes source HTML and preserves unknown or oversized source through the plain-text fallback", async () => {
  const code = 'const value = "<img src=x onerror=alert(1)>";';
  const html = await highlightCode(code, "javascript");
  expect(html).toContain("&lt;img");
  expect(html).not.toContain("<img");
  expect(await highlightCode(code, "unknown")).toBeNull();
  expect(await highlightCode("x".repeat(50001), "javascript")).toBeNull();
  expect(await highlightCode(code, "__proto__")).toBeNull();
  expect(codeLanguage(" C# ")).toBe("csharp");
  expect(codeLanguage("constructor")).toBe("constructor");
});
