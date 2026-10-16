import { app, BrowserWindow, dialog, Menu, shell } from "electron";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { startDesktopServer } from "./server";

app.setName("Code Atelier");
app.setAppUserModelId("com.codeatelier.learning");
const customData = app.commandLine.getSwitchValue("user-data-dir");
if (customData) app.setPath("userData", resolve(customData));
const data = app.getPath("userData");
const here = dirname(fileURLToPath(import.meta.url));
let window: BrowserWindow | undefined;
let local: Awaited<ReturnType<typeof startDesktopServer>> | undefined;
let exiting = false;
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
  if (!local) return;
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
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
    },
  });
  const current = window;
  current.webContents.setWindowOpenHandler(({ url }) => {
    external(url);
    return { action: "deny" };
  });
  current.webContents.on("will-navigate", (event, url) => {
    if (new URL(url).origin !== local?.origin) {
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
  await current.loadURL(local.origin + "/").catch((error: unknown) => {
    // A deliberate navigation can supersede the first load after the window is shown.
    if (
      error instanceof Error &&
      error.message.includes("ERR_ABORTED") &&
      !current.isDestroyed() &&
      current.webContents.getURL().startsWith(local!.origin + "/")
    )
      return;
    throw error;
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
      local = await startDesktopServer({
        directory: join(here, "web"),
        workspace: join(data, "tutor-workspace"),
      });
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
