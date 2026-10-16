import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { assistantPlugin } from "./server/assistant.ts";
export default defineConfig({
  plugins: [react(), assistantPlugin()],
  build: { chunkSizeWarningLimit: 4000 },
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
});
