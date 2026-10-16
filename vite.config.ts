import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { assistantPlugin } from "./server/assistant.ts";
export default defineConfig({
  plugins: [react(), assistantPlugin()],
  server: { watch: { ignored: ["**/.cache/**", "**/desktop-dist/**"] } },
  // Prebundle lazy grammars together so switching tracks cannot invalidate an in-flight editor import.
  optimizeDeps: {
    entries: ["index.html"],
    include: [
      "three",
      "monaco-editor/esm/vs/basic-languages/python/python",
      "monaco-editor/esm/vs/basic-languages/javascript/javascript",
      "highlight.js/lib/core",
      ...[
        "python",
        "javascript",
        "typescript",
        "php",
        "csharp",
        "c",
        "cpp",
        "java",
        "vbnet",
        "r",
        "sql",
        "rust",
        "xml",
        "css",
        "json",
        "bash",
        "powershell",
      ].map((language) => `highlight.js/lib/languages/${language}`),
    ],
  },
  build: { chunkSizeWarningLimit: 4000 },
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
});
