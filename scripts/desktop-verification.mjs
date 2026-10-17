import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

/** Only a successful native check may make a build eligible for the desktop shortcut. */
export async function recordDesktopVerification(executable, mode) {
  if (!["live", "packaged"].includes(mode)) throw new Error("Unknown desktop mode");
  const path = resolve(".cache/desktop/latest.json");
  const manifest = JSON.parse(await readFile(path, "utf8"));
  if (resolve(manifest.executable) !== resolve(executable))
    throw new Error("A different desktop build became current during QA; check it before installing.");
  manifest.verifiedModes = { ...manifest.verifiedModes, [mode]: manifest.builtAt };
  await writeFile(path, JSON.stringify(manifest, null, 2));
}
