import { _electron, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { recordDesktopVerification } from "./desktop-verification.mjs";
const { executable } = JSON.parse(
  await readFile(".cache/desktop/latest.json", "utf8"),
);
const profile = resolve(".cache/desktop-qa", String(Date.now()));
await mkdir(profile, { recursive: true });
await mkdir("test-results", { recursive: true });
let desktop;
const launch = (port = 5187, userData = profile) =>
  _electron.launch({
    executablePath: executable,
    args: [
      `--user-data-dir=${userData}`,
      `--atelier-port=${port}`,
      "--ignore-gpu-blocklist",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
    timeout: 60000,
  });
async function interruptBackend() {
  // Stop only the HTTP server owned by this isolated QA Electron process.
  await desktop.evaluate(async () => {
    const server = process._getActiveHandles().find((handle) =>
      typeof handle.address === "function" && handle.address()?.port === 5187 && typeof handle.closeAllConnections === "function");
    if (!server) throw new Error("QA backend handle not found");
    await new Promise((done, fail) => { server.close((error) => error ? fail(error) : done()); server.closeAllConnections(); });
  });
}
try {
  desktop = await launch();
  let page = await desktop.firstWindow();
  await page.waitForLoadState("load");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await expect(
    page.getByRole("heading", { name: "今天，学点新东西。" }),
  ).toBeVisible();
  const native = await desktop.evaluate(({ BrowserWindow, app, Menu }) => {
    const win = BrowserWindow.getAllWindows()[0];
    const prefs = win.webContents.getLastWebPreferences();
    return {
      title: win.getTitle(),
      name: app.getName(),
      packaged: app.isPackaged,
      menu: Menu.getApplicationMenu(),
      sandbox: prefs.sandbox,
      node: prefs.nodeIntegration,
      isolated: prefs.contextIsolation,
    };
  });
  expect(native).toEqual({
    title: "Code Atelier · 码间",
    name: "Code Atelier",
    packaged: true,
    menu: null,
    sandbox: true,
    node: false,
    isolated: true,
  });
  expect(await page.evaluate(() => typeof window.require)).toBe("undefined");
  const child = spawn(executable, [`--user-data-dir=${profile}`, "--atelier-port=5187"], {
    windowsHide: true,
    stdio: "ignore",
  });
  expect(
    await new Promise((done, reject) => {
      child.on("exit", done);
      child.on("error", reject);
    }),
  ).toBe(0);
  expect(
    await desktop.evaluate(
      ({ BrowserWindow }) => BrowserWindow.getAllWindows().length,
    ),
  ).toBe(1);
  await page.goto("http://127.0.0.1:5187/learn/python/1");
  if (await page.locator("html").getAttribute("data-theme") !== "dark")
    await page.getByRole("button", { name: "切换深色主题", exact: true }).click();
  await expect(page.locator(".monaco-editor").first()).toHaveCSS(
    "background-color",
    "rgb(20, 20, 20)",
  );
  await expect(
    page
      .locator(".monaco-editor .view-lines span")
      .filter({ hasText: /^print$/ }),
  ).toHaveCSS("color", "rgb(97, 199, 232)");
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("Hello, Python!", {
    timeout: 60000,
  });
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill('print("Desktop draft preserved")');
  const note = page.getByRole("textbox", { name: "课程笔记", exact: true });
  await note.fill(
    "Desktop degree practice: explain the boundary, then test it.",
  );
  await expect(
    page.getByText("已保存到本机", { exact: true }).first(),
  ).toBeVisible();
  const config = await page.evaluate(async () =>
    (await fetch("/api/assistant/config")).json(),
  );
  expect(config.providers).toHaveLength(2);
  expect(config.providers.some((provider) => provider.installed)).toBe(true);
  const snapshot = await page.evaluate(() => window.atelierDesktop.capturePage());
  expect(snapshot.dataUrl).toMatch(/^data:image\/jpeg;base64,/);
  expect(snapshot.width).toBeLessThanOrEqual(1440);
  expect(snapshot.height).toBeLessThanOrEqual(1000);
  await interruptBackend();
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  await expect(page.getByRole("button", { name: "重启本机服务", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "重启本机服务", exact: true }).click();
  await expect.poll(() => page.evaluate(async () => { try { return (await fetch("/api/assistant/config")).ok; } catch { return false; } }), { timeout: 15000 }).toBe(true);
  await page.getByRole("textbox", { name: "向 AI 助教提问" }).fill("恢复后继续学习");
  await expect(page.getByRole("button", { name: "发送问题", exact: true })).toBeEnabled();
  await expect(note).toHaveValue("Desktop degree practice: explain the boundary, then test it.");
  await page.getByRole("button", { name: "关闭助教", exact: true }).click();
  await interruptBackend();
  await page.reload().catch(() => { /* The failed navigation is replaced by the local recovery page. */ });
  await expect(page.getByRole("button", { name: "重启并重新连接" })).toBeVisible();
  await page.getByRole("button", { name: "重启并重新连接" }).click();
  await expect(page).toHaveURL("http://127.0.0.1:5187/learn/python/1");
  await expect(note).toHaveValue("Desktop degree practice: explain the boundary, then test it.");
  await page.goto("http://127.0.0.1:5187/learn/three/9");
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText(
    "animation running",
    { timeout: 60000 },
  );
  await expect(page.getByLabel("Three.js 场景")).toBeVisible();
  await page.goto("http://127.0.0.1:5187/practice/python-intern");
  await expect(
    page.getByRole("heading", { name: "把实现连回原理" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page
    .getByRole("textbox", { name: "进阶代码编辑器", exact: true })
    .fill('print("Desktop intern practice")');
  await page.getByRole("button", { name: "运行自测", exact: true }).click();
  await expect(page.getByRole("log", { name: "进阶自测输出" })).toContainText(
    "Desktop intern practice",
    { timeout: 60000 },
  );
  await desktop.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0];
    win.setContentSize(1440, 900);
  });
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );
  await page.screenshot({
    path: "test-results/final-desktop-intern.png",
    animations: "disabled",
  });
  await page.goto("http://127.0.0.1:5187/lab/graphics");
  await page.getByRole("switch", { name: "实时预览", exact: true }).check();
  await expect(
    page.getByRole("region", { name: "实时图形预览", exact: true }),
  ).toHaveAttribute("data-phase", "running");
  await expect(page.getByRole("log", { name: "图形运行输出" })).toContainText(
    "Three.js ready",
  );
  await page.screenshot({
    path: "test-results/final-desktop-three.png",
    animations: "disabled",
  });
  await page.getByRole("button", { name: "WebGL 2 GLSL 与管线" }).click();
  await page.getByRole("switch", { name: "实时预览", exact: true }).check();
  await expect(page.getByRole("log", { name: "图形运行输出" })).toContainText(
    "WebGL 2 ready",
  );
  await desktop.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0];
    win.setContentSize(1439, 900);
    win.setContentSize(1440, 900);
  });
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );
  await page.screenshot({ animations: "disabled" });
  await page.screenshot({
    path: "test-results/final-desktop-webgl.png",
    animations: "disabled",
  });
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  await page.getByRole("button", { name: "截图预览", exact: true }).click();
  await page.getByText(/^查看页面截图 ·/).click();
  await expect(page.getByRole("img", { name: "当前 App 页面截图预览" })).toHaveAttribute("src", /^data:image\/jpeg;base64,/);
  await page.screenshot({ path: "test-results/final-desktop-floating-assistant.png", animations: "disabled" });
  expect(errors).toEqual([]);
  await desktop.close();
  desktop = undefined;
  await expect
    .poll(async () => {
      try {
        await fetch("http://127.0.0.1:5187");
        return false;
      } catch {
        return true;
      }
    })
    .toBe(true);
  desktop = await launch();
  page = await desktop.firstWindow();
  await page.waitForLoadState("load");
  await page.goto("http://127.0.0.1:5187/learn/python/1");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "代码编辑器", exact: true }),
  ).toHaveValue('print("Desktop draft preserved")');
  await expect(
    page.getByRole("textbox", { name: "课程笔记", exact: true }),
  ).toHaveValue("Desktop degree practice: explain the boundary, then test it.");
  await Promise.all([
    page.waitForEvent("load"),
    page.getByRole("button", { name: "刷新页面", exact: true }).click(),
  ]);
  await expect(page).toHaveURL("http://127.0.0.1:5187/learn/python/1");
  await expect(page.getByRole("textbox", { name: "课程笔记", exact: true })).toHaveValue("Desktop degree practice: explain the boundary, then test it.");
  await desktop.close(); desktop = undefined;
  // A known QA fixture owns this port: the App must show recovery instead of killing it.
  const occupied = createServer((_request, response) => response.end("QA port owner"));
  await new Promise((done, fail) => { occupied.once("error", fail); occupied.listen(5188, "127.0.0.1", done); });
  try {
    desktop = await launch(5188, resolve(profile, "startup-recovery"));
    page = await desktop.firstWindow();
    await expect(page.getByRole("button", { name: "重启并重新连接" })).toBeVisible();
    await page.getByRole("button", { name: "重启并重新连接" }).click();
    await expect(page.getByText(/服务未能启动/)).toBeVisible();
    expect(await (await fetch("http://127.0.0.1:5188")).text()).toBe("QA port owner");
    await new Promise((done) => { occupied.close(done); occupied.closeAllConnections(); });
    await page.getByRole("button", { name: "重启并重新连接" }).click();
    await expect(page.getByRole("heading", { name: "今天，学点新东西。" })).toBeVisible();
  } finally {
    if (occupied.listening) await new Promise((done) => { occupied.close(done); occupied.closeAllConnections(); });
  }
  console.log(
    `Desktop QA passed: automatic backend, failed-start recovery, live backend restart, native screenshot, packaged independent window, single instance, isolated renderer, black syntax colors, real Python/Three.js, CLI detection (${config.providers
      .filter((provider) => provider.installed)
      .map((provider) => provider.id)
      .join(
        ", ",
      )}), degree task, persistent drafts/notes/theme, and server shutdown.`,
  );
} finally {
  await desktop?.close();
}
await recordDesktopVerification(executable, "packaged");
