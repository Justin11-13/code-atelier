import { expect, test } from "@playwright/test";

test("refresh waits for the pending IndexedDB write and restores the latest code and notes", async ({ page }) => {
  await page.goto("/learn/python/1");
  await expect(page.locator(".editorMode")).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  const code = 'print("refresh keeps this draft")';
  await page.getByRole("textbox", { name: "代码编辑器", exact: true }).fill(code);
  // A separate live write transaction realistically queues the app's next save.
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("code-atelier", 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction("learning", "readwrite");
      const until = Date.now() + 1500;
      const hold = () => {
        const read = transaction.objectStore("learning").get("state");
        read.onsuccess = () => { if (Date.now() < until) hold(); };
      };
      transaction.oncomplete = () => db.close();
      hold();
      resolve();
    };
  }));
  await page.getByLabel("课程笔记", { exact: true }).fill("刷新前最后一刻写下的笔记。");
  const started = Date.now();
  await page.getByRole("button", { name: "刷新页面", exact: true }).click();
  await expect(page.getByRole("button", { name: "刷新页面", exact: true })).toHaveAttribute("aria-busy", "true");
  await page.waitForEvent("load");
  expect(Date.now() - started).toBeGreaterThan(700);
  await expect(page).toHaveURL(/\/learn\/python\/1$/);
  await expect(page.getByLabel("课程笔记", { exact: true })).toHaveValue("刷新前最后一刻写下的笔记。");
  await expect(page.locator(".editorMode")).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "代码编辑器", exact: true })).toHaveValue(code);
});

test("refresh protects unsaved records and offers export when IndexedDB is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => { throw new DOMException("Storage blocked for refresh test", "SecurityError"); };
  });
  await page.goto("/learn/python/1");
  await page.getByLabel("课程笔记", { exact: true }).fill("这段未保存的内容应留在页面。");
  let navigations = 0;
  page.on("framenavigated", (frame) => { if (frame === page.mainFrame()) navigations++; });
  await page.getByRole("button", { name: "刷新页面", exact: true }).click();
  const message = page.getByRole("alert").filter({ hasText: "学习记录暂未保存" });
  await expect(message).toBeVisible();
  await expect(message.getByRole("link", { name: "导出学习数据" })).toBeVisible();
  await expect(page.getByLabel("课程笔记", { exact: true })).toHaveValue("这段未保存的内容应留在页面。");
  expect(navigations).toBe(0);
});

test("graphics refresh keeps the engine, local draft and theme", async ({ page }) => {
  await page.goto("/lab/graphics?engine=webgl");
  await expect(page.locator(".editorMode")).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  const code = "// Refresh preserves this WebGL draft\nreport('saved');";
  await page.getByRole("textbox", { name: "图形代码编辑器", exact: true }).fill(code);
  await page.getByRole("button", { name: "切换深色主题", exact: true }).click();
  await Promise.all([
    page.waitForEvent("load"),
    page.getByRole("button", { name: "刷新页面", exact: true }).click(),
  ]);
  await expect(page).toHaveURL(/\/lab\/graphics\?engine=webgl$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".editorMode")).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "图形代码编辑器", exact: true })).toHaveValue(code);
});

test("graphics storage failure blocks refresh instead of losing code", async ({ page }) => {
  await page.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("atelier-graphics-")) throw new DOMException("Test storage is full", "QuotaExceededError");
      set.call(this, key, value);
    };
  });
  await page.goto("/lab/graphics");
  await expect(page.locator(".editorMode")).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page.getByRole("textbox", { name: "图形代码编辑器", exact: true }).fill("// my unsaved scene");
  let navigations = 0;
  page.on("framenavigated", (frame) => { if (frame === page.mainFrame()) navigations++; });
  await page.getByRole("button", { name: "刷新页面", exact: true }).click();
  const message = page.getByRole("alert").filter({ hasText: "图形草稿尚未保存" });
  await expect(message).toBeVisible();
  await expect(message.getByRole("link", { name: "导出学习数据" })).toHaveCount(0);
  const pendingDownload = page.waitForEvent("download");
  await message.getByRole("button", { name: "下载未保存的图形源码", exact: true }).click();
  expect((await pendingDownload).suggestedFilename()).toBe("scene.js");
  await expect(page).toHaveURL(/\/lab\/graphics$/);
  await expect(page.getByRole("textbox", { name: "图形代码编辑器", exact: true })).toHaveValue("// my unsaved scene");
  expect(navigations).toBe(0);
});

for (const width of [1440, 768, 390, 320]) {
  test(`refresh is keyboard accessible with no overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/learn/python/1");
    const button = page.getByRole("button", { name: "刷新页面", exact: true });
    await expect(button).toBeVisible();
    await button.focus();
    await expect(button).toBeFocused();
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(40);
    expect(box!.height).toBeGreaterThanOrEqual(40);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await Promise.all([page.waitForEvent("load"), button.press("Enter")]);
    await expect(button).toBeVisible();
  });
}
