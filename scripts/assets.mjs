import { mkdir, readdir, copyFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
const require = createRequire(import.meta.url);
const source = dirname(require.resolve("pyodide/package.json"));
const target = new URL("../public/runtime/pyodide/", import.meta.url);
await mkdir(target, { recursive: true });
for (const file of await readdir(source)) {
  if (/\.(mjs|wasm|zip|json|js)$/.test(file) && file !== "package.json") {
    await copyFile(join(source, file), new URL(file, target));
  }
}
