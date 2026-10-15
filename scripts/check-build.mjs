import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium, expect } from "@playwright/test";
const vite = fileURLToPath(
  new URL("./bin/vite.js", import.meta.resolve("vite/package.json")),
);
const server = spawn(
  process.execPath,
  [vite, "preview", "--host", "127.0.0.1", "--port", "5185", "--strictPort"],
  { stdio: "pipe", windowsHide: true },
);
let exited = false;
server.on("exit", () => {
  exited = true;
});
let browser;
try {
  await expect
    .poll(
      async () => {
        if (exited) throw new Error("Production preview exited");
        try {
          return (await fetch("http://127.0.0.1:5185")).status;
        } catch {
          return 0;
        }
      },
      { timeout: 20000 },
    )
    .toBe(200);
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: [
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  const external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("requestfailed", (request) =>
    errors.push(request.url() + ": " + request.failure()?.errorText),
  );
  page.on("request", (request) => {
    if (
      !request.url().startsWith("http://127.0.0.1:5185") &&
      !request.url().startsWith("blob:") &&
      !request.url().startsWith("data:")
    )
      external.push(request.url());
  });
  await page.goto("http://127.0.0.1:5185/");
  await expect(
    page.getByRole("heading", { name: "今天，学点新东西。" }),
  ).toBeVisible();
  await page.goto("http://127.0.0.1:5185/learn/python/1");
  await expect(page.locator(".editorMode")).toBeVisible();
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("Hello, Python!", {
    timeout: 60000,
  });
  await page.goto("http://127.0.0.1:5185/learn/three/9");
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText(
    "animation running",
  );
  await expect(page.getByLabel("Three.js 场景")).toBeVisible();
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
  console.log(
    "Production build: home, Monaco, Python WASM and Three.js Worker passed; zero failed or external requests.",
  );
} finally {
  await browser?.close();
  server.kill();
}
