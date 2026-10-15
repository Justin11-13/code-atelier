import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
// Keep test transforms in the workspace on restricted Windows installations.
const directory = resolve(".cache/test-tmp");
await mkdir(directory, { recursive: true });
process.env.TEMP = directory;
process.env.TMP = directory;
await import(
  pathToFileURL(
    resolve(
      fileURLToPath(new URL(".", import.meta.resolve("vitest/package.json"))),
      "vitest.mjs",
    ),
  ).href
);
