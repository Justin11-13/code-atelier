import { _electron, expect } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { recordDesktopVerification } from "./desktop-verification.mjs";

const root = process.cwd();
const { executable } = JSON.parse(await readFile(".cache/desktop/latest.json", "utf8"));
const profile = resolve(".cache/desktop-live-qa", String(Date.now()));
await mkdir(profile, { recursive: true });
const origin = "http://127.0.0.1:5191";
let desktop;
try {
  desktop = await _electron.launch({
    executablePath: executable,
    args: [`--user-data-dir=${profile}`, "--atelier-port=5191", `--atelier-live-root=${root}`],
    timeout: 60000,
  });
  const page = await desktop.firstWindow();
  const liveDiagnostics = [];
  page.on("console", message => { if (/\[vite\]|WebSocket/.test(message.text())) liveDiagnostics.push(message.text()); });
  page.on("websocket", socket => {
    const address = new URL(socket.url());
    liveDiagnostics.push("websocket " + address.origin + address.pathname);
    socket.on("framereceived", event => { if (typeof event.payload === "string" && /update|connected|error/.test(event.payload)) liveDiagnostics.push(event.payload.slice(0, 500)); });
  });
  await expect(page.getByRole("heading", { name: "今天，学点新东西。" })).toBeVisible();
  expect(await page.locator('script[src="/@vite/client"]').count()).toBe(1);
  await page.goto(origin + "/learn/python/2");
  await expect(page.getByRole("heading", { name: "变量与动态类型", exact: true })).toBeVisible();
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("15", { timeout: 60000 });
  expect(await page.locator("body").evaluate(element => getComputedStyle(element).scrollbarWidth)).toBe("none");
  const config = await page.evaluate(async () => (await fetch("/api/assistant/config")).json());
  expect(config.providers).toHaveLength(2);
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  const before = (await dialog.boundingBox()).width;
  await page.getByRole("button", { name: "从左下角调整助教窗口大小" }).focus();
  await page.keyboard.press("Shift+ArrowRight");
  await expect.poll(async () => (await dialog.boundingBox()).width).toBeCloseTo(before + 50, 0);
  const prompt = page.getByRole("textbox", { name: "向 AI 助教提问" });
  expect((await prompt.boundingBox()).height).toBeLessThanOrEqual(36);
  const composerHeight = await prompt.evaluate(element => element.closest("footer").getBoundingClientRect().height);
  expect(composerHeight).toBeLessThanOrEqual(120);
  await page.getByRole("button", { name: "关闭助教", exact: true }).click();
  // An isolated module proves native HMR without modifying any tracked source or personal data.
  // Vite deliberately ignores test-results and .cache; use an isolated watched fixture.
  const probeRoot = resolve(".desktop-qa/live-probes", String(Date.now()));
  await mkdir(probeRoot, { recursive: true });
  const modulePath = resolve(probeRoot, "live-probe.js");
  await writeFile(modulePath, 'document.documentElement.dataset.liveProbe = "before"; if (import.meta.hot) import.meta.hot.accept();');
  await page.evaluate(async (path) => { await import(/* @vite-ignore */ path); }, "/@fs/" + modulePath.replaceAll("\\", "/"));
  await expect(page.locator("html")).toHaveAttribute("data-live-probe", "before");
  const marker = await page.evaluate(() => { window.__liveDocument = crypto.randomUUID(); return window.__liveDocument; });
  await writeFile(modulePath, 'document.documentElement.dataset.liveProbe = "after"; if (import.meta.hot) import.meta.hot.accept();');
  try { await expect(page.locator("html")).toHaveAttribute("data-live-probe", "after", { timeout: 15000 }); }
  catch (error) { console.error("Native HMR diagnostics:", liveDiagnostics); throw error; }
  expect(await page.evaluate(() => window.__liveDocument)).toBe(marker);
  await page.evaluate(() => window.atelierDesktop.restartBackend());
  await expect.poll(async () => {
    try { return (await fetch(origin + "/api/assistant/config")).ok; } catch { return false; }
  }).toBe(true);
  // Vite reconnects its socket and may reload after its managed server restarts.
  // If that supersedes this QA navigation, retry until the actual lesson renders.
  await expect(async () => {
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "变量与动态类型", exact: true })).toBeVisible();
  }).toPass({ timeout: 20000 });
  await expect(page.locator(".monaco-editor").first()).toBeVisible();
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("15", { timeout: 60000 });
  await page.screenshot({ path: "test-results/live-desktop-lesson.png", animations: "disabled" });
  await desktop.close(); desktop = undefined;
  await expect.poll(async () => { try { await fetch(origin); return false; } catch { return true; } }).toBe(true);
  await recordDesktopVerification(executable, "live");
  console.log("Live desktop QA passed: own hidden backend, source HMR without reload, black hidden-scrollbar UI, resizable tutor, compact composer, backend restart, and clean shutdown.");
} finally { await desktop?.close(); }
