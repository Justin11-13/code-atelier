import { expect, test } from "@playwright/test";

test("practice reveals the output and switches lessons without changing progress", async ({ page }) => {
  await page.goto("/");
  const sheet = page.getByRole("region", { name: "随堂练习" });
  const progress = page.getByRole("progressbar", { name: "当前路线进度" });
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await expect(sheet.locator("pre")).toHaveText('print("Hello, Python!")');
  await sheet.getByRole("button", { name: "查看答案" }).click();
  await expect(sheet.locator("pre")).toHaveText("Hello, Python!");
  await sheet.getByRole("button", { name: "下一题" }).click();
  await expect(sheet.getByRole("button", { name: "查看答案" })).toBeVisible();
  await expect(sheet.locator("pre")).toContainText("price = 12");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await sheet.getByRole("link", { name: "去试一试" }).click();
  await expect(page).toHaveURL("/learn/python/2");
});

test("the study desk uses saved completions and the most recent track", async ({ page }) => {
  await page.goto("/settings");
  await page.getByLabel("导入学习数据").setInputFiles({
    name: "progress.json", mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      version: 1, projects: {}, lessons: {
        "python-01": { completion: "passed", updatedAt: 1 },
        "javascript-01": { completion: "self", updatedAt: 2 },
      },
    })),
  });
  await page.getByRole("button", { name: "确认合并记录" }).click();
  await expect(page.getByRole("status")).toContainText("导入完成");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "继续学习", exact: true })).toHaveAttribute("href", "/learn/javascript/2");
  await expect(page.getByRole("progressbar", { name: "当前路线进度" })).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByText("已完成 2 节课程", { exact: true })).toBeVisible();
});

test("narrow screens keep the practice controls and the long code accessible", async ({page}) => {
  await page.goto("/");
  const sheet = page.getByRole("region", { name: "随堂练习" });
  await sheet.getByRole("button", {name: "上一题"}).click();
  await expect(sheet.getByRole("link")).toHaveAttribute("href", "/learn/python/24");
  for (const width of [320, 390, 768, 1024]) {
    await page.setViewportSize({width, height: 844});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await sheet.getByRole("button", {name: "查看答案"}).click();
    await sheet.getByRole("button", {name: "返回题目"}).click();
  }
});
