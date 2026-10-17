import { spawn } from "node:child_process";
import { access, appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const origin = "http://127.0.0.1:5186";
const logs = join(root, ".cache", "desktop");
export async function inspectServer(address = origin) {
  try {
    const response = await fetch(address, {
      signal: AbortSignal.timeout(1500),
      redirect: "error",
    });
    const body = await response.text();
    return response.ok &&
      /<meta\s+name="application-name"\s+content="Code Atelier"/.test(body)
      ? "ready"
      : "foreign";
  } catch (error) {
    return error?.cause?.code === "ECONNREFUSED" ? "missing" : "unreachable";
  }
}
async function launch() {
  if (process.argv.includes("--check")) {
    const status = await inspectServer();
    console.log(`${status}: ${origin}`);
    process.exitCode = status === "ready" ? 0 : 1;
    return;
  }
  const manifest = JSON.parse(
    await readFile(join(logs, "latest.json"), "utf8").catch(() => {
      throw new Error(
        "Desktop build is missing. Run pnpm desktop:build first.",
      );
    }),
  );
  if (typeof manifest.executable !== "string")
    throw new Error("Invalid desktop manifest");
  const executable = resolve(manifest.executable);
  const path = relative(join(root, "desktop-dist"), executable);
  if (path === ".." || path.startsWith(".." + sep) || isAbsolute(path))
    throw new Error("Invalid desktop app location");
  await access(executable);
  const args = process.argv.includes("--packaged") ? [] : [`--atelier-live-root=${root}`];
  const child = spawn(executable, args, {
    cwd: dirname(executable),
    windowsHide: false,
    detached: true,
    stdio: "ignore",
  });
  await new Promise((done, reject) => {
    child.once("spawn", done);
    child.once("error", reject);
  });
  child.unref();
  await mkdir(logs, { recursive: true });
  await appendFile(
    join(logs, "launcher.log"),
    `${new Date().toISOString()} opened desktop app\n`,
  );
}
if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  launch().catch(async (error) => {
    await mkdir(logs, { recursive: true }).catch(() => {});
    await appendFile(
      join(logs, "launcher.log"),
      `${new Date().toISOString()} ${String(error)}\n`,
    ).catch(() => {});
    if (process.platform === "win32" && !process.argv.includes("--check")) {
      const alert = spawn(
        "wscript.exe",
        [join(root, "scripts/launch-hidden.vbs"), "--error", String(error)],
        { windowsHide: true, stdio: "ignore" },
      );
      alert.on("error", () => {});
    }
    console.error(String(error));
    process.exitCode = 1;
  });
}
