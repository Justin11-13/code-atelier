import { spawn } from "node:child_process";
import { access, readFile, realpath } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

/** Own one hidden development server; readiness arrives over private IPC, never from an occupied port. */
export async function startLiveDesktopServer(options: {
  directory: string;
  port: number;
  log?: (message: string) => Promise<void>;
}): Promise<{ origin: string; close: () => Promise<void> }> {
  const root = await realpath(options.directory);
  const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
  if (pkg.name !== "code-atelier") throw new Error("实时更新目录不是 Code Atelier 项目。");
  const entry = join(root, "scripts", "desktop-live-server.mjs");
  await access(entry);
  // Resolve against this source checkout, rather than the packaged App's ASAR.
  const require = createRequire(join(root, "package.json"));
  const viteModule = require.resolve("vite");
  if (!Number.isInteger(options.port) || options.port < 1024 || options.port > 65535)
    throw new Error("实时服务端口无效。");
  const child = spawn(process.execPath, [entry, String(options.port), viteModule], {
    cwd: root,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" },
    windowsHide: true,
    detached: process.platform !== "win32",
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  let output = "";
  const collect = (chunk: Buffer) => { output = (output + chunk.toString()).slice(-4000); };
  child.stdout?.on("data", collect);
  child.stderr?.on("data", collect);
  const exited = new Promise<void>((done) => child.once("close", () => done()));
  let stopping: Promise<void> | undefined;
  const close = () => stopping ??= (async () => {
    if (child.exitCode !== null || child.signalCode !== null) { await exited; return; }
    if (child.connected) child.send({ type: "stop" }, () => {});
    const graceful = await Promise.race([
      exited.then(() => true),
      new Promise<false>((done) => { const timer = setTimeout(() => done(false), 2500); timer.unref(); }),
    ]);
    if (graceful) return;
    if (process.platform === "win32" && child.pid) {
      // Only this owned child and its descendants; no port-based process termination.
      await new Promise<void>((done) => {
        const killer = spawn("taskkill.exe", ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" });
        killer.once("error", () => { child.kill(); done(); });
        killer.once("close", () => done());
      });
    } else {
      try { if (child.pid) process.kill(-child.pid, "SIGTERM"); } catch { child.kill(); }
    }
    await exited;
  })();
  try {
    await new Promise<void>((done, reject) => {
      const timer = setTimeout(() => finish(new Error("实时服务启动超时，请检查项目依赖后重试。")), 30000);
      const onError = (error: Error) => finish(error);
      const onExit = () => finish(new Error("实时服务启动失败。" + (output ? "\n" + output : "")));
      const onMessage = (message: unknown) => {
        if (!message || typeof message !== "object" || !("type" in message)) return;
        if (message.type === "ready") finish();
        if (message.type === "failed") finish(new Error("error" in message ? String(message.error) : "实时服务无法启动。"));
      };
      function finish(error?: Error) {
        clearTimeout(timer);
        child.off("error", onError);
        child.off("exit", onExit);
        child.off("message", onMessage);
        if (error) reject(error); else done();
      }
      child.once("error", onError);
      child.once("exit", onExit);
      child.on("message", onMessage);
    });
  } catch (error) {
    await close();
    throw error;
  }
  child.on("error", (error) => { void options.log?.("live backend error " + String(error)).catch(() => {}); });
  child.once("exit", (code) => {
    if (!stopping) void options.log?.(`live backend exited code=${code}`).catch(() => {});
  });
  return { origin: `http://127.0.0.1:${options.port}`, close };
}
