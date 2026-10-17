import {
  access,
  copyFile,
  cp,
  mkdir,
  readFile,
  writeFile,
} from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { build } from "vite";
import { packager } from "@electron/packager";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const version = JSON.parse(
  await readFile(join(root, "node_modules/electron/package.json"), "utf8"),
).version;
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const staging = join(root, ".cache/desktop-staging", stamp);
// Keep Electron's download/extraction temporary files inside this workspace on Windows.
const temporary = join(root, ".cache/desktop-temp");
await mkdir(temporary, { recursive: true });
process.env.TEMP = temporary;
process.env.TMP = temporary;
await access(join(root, "dist/index.html"));
await mkdir(staging, { recursive: true });
await build({
  configFile: false,
  publicDir: false,
  root,
  build: {
    ssr: join(root, "desktop/main.ts"),
    outDir: staging,
    emptyOutDir: false,
    target: "node24",
    minify: false,
    rolldownOptions: {
      external: ["electron"],
      output: { entryFileNames: "main.mjs" },
    },
  },
});
await cp(join(root, "dist"), join(staging, "web"), { recursive: true });
await build({ configFile: false, publicDir: false, root, build: { ssr: join(root, "desktop/preload.ts"), outDir: staging, emptyOutDir: false, target: "node24", rolldownOptions: { external: ["electron"], output: { format: "cjs", entryFileNames: "preload.cjs" } } } });
await copyFile(join(root, "desktop/recovery.html"), join(staging, "recovery.html"));
await copyFile(join(root, "desktop/recovery.js"), join(staging, "recovery.js"));
await copyFile(join(root, "public/favicon.ico"), join(staging, "favicon.ico"));
await writeFile(
  join(staging, "package.json"),
  JSON.stringify({
    name: "code-atelier",
    productName: "Code Atelier",
    version: pkg.version,
    main: "main.mjs",
    type: "module",
    private: true,
  }),
);
const paths = await packager({
  dir: staging,
  out: join(root, "desktop-dist", stamp),
  name: "Code Atelier",
  executableName: "Code Atelier",
  platform: "win32",
  arch: "x64",
  electronVersion: version,
  appVersion: pkg.version,
  icon: join(root, "public/favicon.ico"),
  asar: true,
  prune: false,
  overwrite: false,
  download: { cacheRoot: join(root, ".cache/electron-downloads") },
  tmpdir: join(root, ".cache/electron-packager"),
  // Windows virus scanners briefly hold extracted executable files open.
  afterExtract: [
    async () => {
      await delay(2000);
    },
  ],
  win32metadata: {
    CompanyName: "Code Atelier",
    FileDescription: "Code Atelier Programming Workspace",
    ProductName: "Code Atelier",
  },
});
const executable = join(paths[0], "Code Atelier.exe");
await access(executable);
await mkdir(join(root, ".cache/desktop"), { recursive: true });
await writeFile(
  join(root, ".cache/desktop/latest.json"),
  JSON.stringify(
    { executable, version: pkg.version, builtAt: new Date().toISOString() },
    null,
    2,
  ),
);
console.log(`Desktop app: ${executable}`);
