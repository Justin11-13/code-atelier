import { expect, test } from "@playwright/test";

test("internal navigation keeps the document and content frame without replaying full-page fades", async ({ page }) => {
  const documents: string[] = [];
  page.on("request", request => {
    if (request.resourceType() === "document" && request.frame() === page.mainFrame()) documents.push(request.url());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "今天，学点新东西。" })).toBeVisible();
  const frame = await page.locator("main > div").elementHandle();
  const navigation = await page.getByRole("navigation", { name: "主要导航" }).elementHandle();
  for (const href of ["/courses", "/compare", "/practice", "/library", "/settings"]) {
    if (!["/courses", "/practice"].includes(href)) await page.getByRole("button", { name: "更多导航", exact: true }).click();
    await page.locator(`a[href="${href}"]`).first().click();
    await expect(page).toHaveURL(href);
    await expect(page.locator("main h1").first()).toBeVisible();
    expect(await frame!.evaluate(element => element.isConnected)).toBe(true);
    expect(await navigation!.evaluate(element => element.isConnected)).toBe(true);
    expect(await page.locator("main > div").evaluate(element => getComputedStyle(element).opacity)).toBe("1");
    expect(await page.locator("main").evaluate(element => element.getAnimations({ subtree: true }).some(animation => /pageEnter|cardEnter/.test((animation as CSSAnimation).animationName ?? "")))).toBe(false);
  }
  await page.goBack(); await expect(page).toHaveURL("/library");
  expect(documents).toHaveLength(1);
});

test("next lesson reuses loaded course data and returns to the saved draft without a loading flash", async ({ page }) => {
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page.getByRole("textbox", { name: "代码编辑器", exact: true }).fill('print("route draft preserved")');
  await expect(page.getByText("已保存到本机", { exact: true }).first()).toBeVisible();
  await page.evaluate(() => {
    const probe = window as unknown as { loadingFlash: boolean };
    probe.loadingFlash = false;
    new MutationObserver(() => {
      if (document.querySelector("main")?.textContent?.includes("正在打开课程")) probe.loadingFlash = true;
    }).observe(document.querySelector("main")!, { childList: true, subtree: true });
  });
  await page.getByRole("navigation", { name: "课程翻页" }).getByRole("link", { name: "下一课", exact: true }).click();
  await expect(page).toHaveURL("/learn/python/2");
  await expect(page.locator("#lesson-reading h1")).toBeVisible();
  await page.getByRole("navigation", { name: "课程翻页" }).getByRole("link", { name: "上一课", exact: true }).click();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "代码编辑器", exact: true })).toHaveValue('print("route draft preserved")');
  expect(await page.evaluate(() => (window as unknown as { loadingFlash: boolean }).loadingFlash)).toBe(false);
});

test("course discovery downloads content only for active searches and respects language filters", async ({ page }) => {
  const tracks: string[] = [];
  page.on("request", request => { if (/\/src\/content\/tracks\//.test(request.url())) tracks.push(request.url()); });
  await page.goto("/courses");
  await expect(page.locator('main a[href^="/tracks/"]')).toHaveCount(12);
  expect(tracks).toEqual([]);
  await page.getByLabel("筛选语言").selectOption("python");
  await page.getByLabel("搜索课程", { exact: true }).fill("函数");
  await expect(page.locator('main a[href^="/learn/python/"]').first()).toBeVisible();
  expect(tracks).toHaveLength(1);
  expect(tracks[0]).toContain("/tracks/python.ts");
  await page.getByLabel("筛选语言").selectOption("all");
  await expect.poll(() => tracks.length).toBe(12);
  await expect(page.locator('main a[href^="/learn/javascript/"]').first()).toBeVisible();
});

test("phone editing avoids Monaco and keeps the draft when the desktop editor loads", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const monaco: string[] = [];
  page.on("request", request => { if (/monaco-editor|MonacoSurface/.test(request.url())) monaco.push(request.url()); });
  await page.goto("/learn/python/1");
  await page.getByRole("tab", { name: "代码", exact: true }).click();
  const editor = page.getByRole("textbox", { name: "代码编辑器", exact: true });
  await editor.fill('print("lightweight mobile draft")');
  await expect(page.getByText("已保存到本机", { exact: true }).first()).toBeVisible();
  expect(monaco).toEqual([]);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".monaco-editor")).toBeVisible();
  await expect(page.locator(".monaco-editor .view-lines")).toContainText("lightweight mobile draft");
  expect(monaco.length).toBeGreaterThan(0);
});

test("a failed lazy route recovers by navigating within the same document", async ({ page }) => {
  await page.route("**/src/pages/GraphicsLab.tsx*", route => route.fulfill({ contentType: "text/javascript", body: 'throw new Error("Controlled route failure"); export default function Page() {}' }));
  await page.goto("/");
  await page.getByRole("navigation", { name: "主要导航" }).getByRole("link", { name: "实时 3D 实验室" }).click();
  await expect(page.getByRole("heading", { name: "页面暂时未能载入。" })).toBeVisible();
  await page.getByRole("button", { name: "更多导航", exact: true }).click();
  await page.getByRole("dialog", { name: "更多导航", exact: true }).getByRole("link", { name: "跨语言对照" }).click();
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.getByRole("heading", { name: "页面暂时未能载入。" })).not.toBeVisible();
});
