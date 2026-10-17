import { app, BrowserWindow, dialog, Menu, shell, ipcMain } from "electron";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { startDesktopServer } from "./server";
import { startLiveDesktopServer } from "./live-server";

app.setName("Code Atelier");
app.setAppUserModelId("com.codeatelier.learning");
const customData = app.commandLine.getSwitchValue("user-data-dir");
if (customData) app.setPath("userData", resolve(customData));
const data = app.getPath("userData");
const here = dirname(fileURLToPath(import.meta.url));
const portArg = Number(app.commandLine.getSwitchValue("atelier-port") || 5186);
const port = Number.isInteger(portArg) && portArg >= 1024 && portArg <= 65535 ? portArg : 5186;
const origin = `http://127.0.0.1:${port}`;
const liveRoot = app.commandLine.getSwitchValue("atelier-live-root");
const recoveryURL = pathToFileURL(join(here, "recovery.html")).href;
let recoveryTarget = origin + "/";
let window: BrowserWindow | undefined;
let local: { origin: string; close: () => Promise<void> } | undefined;
let exiting = false;
let restarting: Promise<{ ready: boolean; origin: string }> | null = null;
function restartBackend() {
  if (restarting) return restarting;
  restarting = (async () => {
    await local?.close(); local = undefined;
    local = liveRoot
      ? await startLiveDesktopServer({ directory: liveRoot, port, log })
      : await startDesktopServer({ directory: join(here, "web"), workspace: join(data, "tutor-workspace"), port });
    if (window?.webContents.getURL() === recoveryURL) await window.loadURL(recoveryTarget);
    await log(`backend ready ${origin} mode=${liveRoot ? "live" : "packaged"}`);
    return { ready: true, origin };
  })().finally(() => { restarting = null; });
  return restarting;
}
function trusted(event: Electron.IpcMainInvokeEvent) {
  const url = event.senderFrame?.url ?? "";
  if (event.sender !== window?.webContents || event.senderFrame !== event.sender.mainFrame ||
      !(url === recoveryURL || url.startsWith(origin + "/"))) throw new Error("Unsupported app frame");
}
ipcMain.handle("atelier:restart-backend", (event) => { trusted(event); return restartBackend(); });
ipcMain.handle("atelier:capture-page", async (event) => {
  trusted(event);
  const captured = await event.sender.capturePage();
  const size = captured.getSize();
  const ratio = Math.min(1, 1440 / size.width, 1000 / size.height);
  const image = ratio < 1 ? captured.resize({ width: Math.round(size.width * ratio), height: Math.round(size.height * ratio) }) : captured;
  const value = image.getSize();
  return { dataUrl: "data:image/jpeg;base64," + image.toJPEG(82).toString("base64"), ...value, capturedAt: new Date().toISOString() };
});
const log = async (message: string) => {
  await mkdir(data, { recursive: true });
  await appendFile(
    join(data, "desktop.log"),
    `${new Date().toISOString()} ${message}\n`,
  );
};
function external(url: string) {
  // Only deliberate documentation links may open outside the app.
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" && !parsed.username && !parsed.password)
      void shell.openExternal(parsed.href).catch(() => {});
  } catch {
    /* Invalid URLs stay closed. */
  }
}
async function openWindow() {
  let bounds = { width: 1440, height: 960, maximized: false };
  try {
    const saved = JSON.parse(await readFile(join(data, "window.json"), "utf8"));
    if (Number.isInteger(saved.width) && Number.isInteger(saved.height))
      bounds = {
        width: Math.max(800, Math.min(2560, saved.width)),
        height: Math.max(600, Math.min(1600, saved.height)),
        maximized: saved.maximized === true,
      };
  } catch {
    /* First launch uses the centered default size. */
  }
  window = new BrowserWindow({
    ...bounds,
    minWidth: 800,
    minHeight: 600,
    show: false,
    title: "Code Atelier · 码间",
    icon: join(here, "favicon.ico"),
    backgroundColor: "#141414",
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(here, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
    },
  });
  const current = window;
  let recoveryLoad: Promise<void> | undefined;
  const showRecovery = () => {
    if (current.isDestroyed()) return Promise.resolve();
    recoveryLoad ??= current.loadFile(join(here, "recovery.html")).finally(() => { recoveryLoad = undefined; });
    return recoveryLoad;
  };
  current.webContents.on("did-fail-load", (_event, code, description, url, mainFrame) => {
    if (!mainFrame || code === -3 || !url.startsWith(origin + "/")) return;
    recoveryTarget = url;
    void log(`page load failed ${code} ${description}`);
    void showRecovery().catch((error) => log(String(error)));
  });
  current.webContents.setWindowOpenHandler(({ url }) => {
    external(url);
    return { action: "deny" };
  });
  current.webContents.on("will-navigate", (event, url) => {
    if (new URL(url).origin !== origin) {
      event.preventDefault();
      external(url);
    }
  });
  current.webContents.on("will-attach-webview", (event) =>
    event.preventDefault(),
  );
  current.webContents.session.setPermissionRequestHandler(
    (_contents, permission, callback) => {
      callback(permission === "clipboard-sanitized-write");
    },
  );
  current.on("page-title-updated", (event) => {
    event.preventDefault();
    current.setTitle("Code Atelier · 码间");
  });
  current.once("ready-to-show", () => {
    if (bounds.maximized) current.maximize();
    current.show();
    void log(`window ready pid=${process.pid} origin=${local?.origin}`);
  });
  current.on("close", () => {
    const size = current.getNormalBounds();
    void writeFile(
      join(data, "window.json"),
      JSON.stringify({
        width: size.width,
        height: size.height,
        maximized: current.isMaximized(),
      }),
    ).catch(() => {});
  });
  current.on("closed", () => {
    window = undefined;
  });
  if (!local) { await showRecovery(); return; }
  await current.loadURL(origin + "/").catch(async (error: unknown) => {
    // A deliberate navigation can supersede the first load after the window is shown.
    if (
      error instanceof Error &&
      error.message.includes("ERR_ABORTED") &&
      !current.isDestroyed() &&
        current.webContents.getURL().startsWith(origin + "/")
    )
      return;
    await log(String(error));
    await showRecovery();
  });
}
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (window) {
      if (window.isMinimized()) window.restore();
      window.show();
      window.focus();
    }
  });
  app.on("window-all-closed", () => app.quit());
  app.on("before-quit", (event) => {
    if (exiting || !local) return;
    event.preventDefault();
    exiting = true;
    void local.close().finally(() => app.quit());
  });
  void app
    .whenReady()
    .then(async () => {
      await mkdir(join(data, "tutor-workspace"), { recursive: true });
      Menu.setApplicationMenu(null);
      await restartBackend().catch(async (error) => { await log(String(error)); });
      await openWindow();
    })
    .catch(async (error) => {
      await log(String(error)).catch(() => {});
      dialog.showErrorBox(
        "Code Atelier 无法启动",
        `请检查桌面日志：${join(data, "desktop.log")}\n${String(error)}`,
      );
      app.quit();
    });
}
