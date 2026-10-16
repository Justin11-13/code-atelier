import hljs from "highlight.js/lib/core";
import type { LanguageFn } from "highlight.js";
const loaders: Record<string, () => Promise<{ default: LanguageFn }>> = {
  python: () => import("highlight.js/lib/languages/python"),
  javascript: () => import("highlight.js/lib/languages/javascript"),
  typescript: () => import("highlight.js/lib/languages/typescript"),
  php: () => import("highlight.js/lib/languages/php"),
  csharp: () => import("highlight.js/lib/languages/csharp"),
  c: () => import("highlight.js/lib/languages/c"),
  cpp: () => import("highlight.js/lib/languages/cpp"),
  java: () => import("highlight.js/lib/languages/java"),
  vbnet: () => import("highlight.js/lib/languages/vbnet"),
  r: () => import("highlight.js/lib/languages/r"),
  sql: () => import("highlight.js/lib/languages/sql"),
  rust: () => import("highlight.js/lib/languages/rust"),
  xml: () => import("highlight.js/lib/languages/xml"),
  css: () => import("highlight.js/lib/languages/css"),
  json: () => import("highlight.js/lib/languages/json"),
  bash: () => import("highlight.js/lib/languages/bash"),
  powershell: () => import("highlight.js/lib/languages/powershell"),
};
const aliases: Record<string, string> = {
  py: "python",
  js: "javascript",
  three: "javascript",
  "three.js": "javascript",
  ts: "typescript",
  cs: "csharp",
  "c#": "csharp",
  "c++": "cpp",
  vb: "vbnet",
  "visual basic": "vbnet",
  rs: "rust",
  html: "xml",
  shell: "bash",
  sh: "bash",
  ps1: "powershell",
};
const loaded = new Map<string, Promise<void>>();
export function codeLanguage(language: string) {
  const key = language.trim().toLowerCase();
  return Object.hasOwn(aliases, key) ? aliases[key] : key;
}
/** Explicit grammars only: never guess a language or interpret source HTML. */
export async function highlightCode(
  code: string,
  language: string,
): Promise<string | null> {
  const name = codeLanguage(language);
  if (!Object.hasOwn(loaders, name) || code.length > 50_000) return null;
  try {
    if (!loaded.has(name))
      loaded.set(
        name,
        loaders[name]()
          .then((grammar) => {
            hljs.registerLanguage(name, grammar.default);
          })
          .catch((error: unknown) => {
            loaded.delete(name);
            throw error;
          }),
      );
    await loaded.get(name);
    return hljs.highlight(code, { language: name, ignoreIllegals: true }).value;
  } catch {
    return null;
  }
}
