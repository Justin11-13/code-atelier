import { expect, test, type Page } from "@playwright/test";
const fixture = {
  version: 1,
  lessons: {
    "python-01": {
      notes: "用自己的话理解 print 与 stdout。",
      bookmarked: true,
      completion: "passed",
      updatedAt: 1792100000000,
    },
    "javascript-01": {
      notes: "JavaScript 通过 console.log 输出。",
      updatedAt: 1792200000000,
    },
    "python-02": { bookmarked: true, updatedAt: 1e20 },
  },
  projects: {},
};
async function selectBackup(page: Page) {
  await page.getByLabel("导入学习数据").setInputFiles({
    name: "my-learning-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await expect(
    page.getByRole("button", { name: "确认合并记录", exact: true }),
  ).toBeVisible();
}
async function importFixture(page: Page) {
  await page.goto("/settings");
  await selectBackup(page);
  await page.getByRole("button", { name: "确认合并记录", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("导入完成");
}
test("active course filters can be removed individually without losing the other choices", async ({
  page,
}) => {
  await page.goto("/courses?q=函数&language=python&level=基础");
  await expect(page.locator('main a[href^="/learn/"]')).not.toHaveCount(0);
  await page.getByRole("button", { name: "移除难度筛选", exact: true }).click();
  await expect(page.getByLabel("筛选难度")).toHaveValue("全部难度");
  await expect(page.getByLabel("筛选语言")).toHaveValue("python");
  await expect(page.getByLabel("搜索课程", { exact: true })).toHaveValue(
    "函数",
  );
  await page
    .getByRole("button", { name: "移除关键词筛选", exact: true })
    .click();
  await expect(page.getByLabel("搜索课程", { exact: true })).toBeFocused();
  await expect(page.locator('main a[href^="/tracks/"]')).toHaveCount(1);
  await page.getByRole("button", { name: "移除语言筛选", exact: true }).click();
  await expect(page.locator('main a[href^="/tracks/"]')).toHaveCount(12);
});
test("comparison controls expose selection, swap both languages and survive reload", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/compare");
  await page.getByRole("button", { name: "函数", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "函数", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("左侧语言").selectOption("sql");
  await page.getByRole("button", { name: "交换语言", exact: true }).click();
  await expect(page.getByLabel("左侧语言")).toHaveValue("javascript");
  await expect(page.getByLabel("右侧语言")).toHaveValue("sql");
  await page.reload();
  await expect(page.getByLabel("右侧语言")).toHaveValue("sql");
  await expect(
    page.getByRole("button", { name: "函数", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "复制JavaScript 函数示例", exact: true })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "const add",
  );
  await page.goto("/compare?a=missing&b=missing&concept=missing");
  await expect(page.getByLabel("左侧语言")).toHaveValue("python");
  await expect(page.getByLabel("右侧语言")).toHaveValue("javascript");
  await expect(
    page.getByRole("button", { name: "类型", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});
test("library searches notes, filters bookmarks, preserves URL state and handles out-of-range dates", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await importFixture(page);
  await page.goto("/library");
  const cards = page.locator('main a[href^="/learn/"]');
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText("更新时间未知");
  await page.getByRole("button", { name: "笔记 2", exact: true }).click();
  await expect(cards).toHaveCount(2);
  // Assert the settled layout, after the filtered cards finish moving to their
  // new cells. The alignment contract remains one pixel at both boundaries.
  await cards.evaluateAll(elements => Promise.all(elements.flatMap(element => element.getAnimations().map(animation => animation.finished))));
  const bounds = await cards.evaluateAll((elements) =>
    elements.map((element) => {
      const r = element.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    }),
  );
  expect(Math.abs(bounds[0].top - bounds[1].top)).toBeLessThanOrEqual(1);
  expect(Math.abs(bounds[0].bottom - bounds[1].bottom)).toBeLessThanOrEqual(1);
  await page.getByLabel("搜索收藏与笔记").fill("stdout");
  await expect(cards).toHaveCount(1);
  await page.reload();
  await expect(page.getByLabel("搜索收藏与笔记")).toHaveValue("stdout");
  await expect(
    page.getByRole("button", { name: "笔记 2", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("搜索收藏与笔记").fill("no matching note");
  await expect(
    page.getByRole("heading", { name: "暂时没有匹配的学习线索" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "显示全部收藏与笔记", exact: true })
    .click();
  await expect(cards).toHaveCount(3);
  await expect(page.getByLabel("搜索收藏与笔记")).toBeFocused();
  await page.getByRole("button", { name: "收藏 2", exact: true }).click();
  await expect(cards).toHaveCount(2);
  expect(errors).toEqual([]);
  await page.screenshot({
    path: "test-results/atelier-library.png",
    animations: "disabled",
    fullPage: true,
  });
});
test("backup preview shows actual counts, can be cancelled and retains local conflicts", async ({
  page,
}) => {
  await page.goto("/settings");
  await selectBackup(page);
  await expect(
    page.getByText("my-learning-backup.json", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/将新增 3 条课程记录、0 条项目记录/),
  ).toBeVisible();
  const summary = page.getByRole("definition");
  await expect(summary).toHaveCount(6);
  await page.getByRole("button", { name: "取消导入", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("已取消导入");
  await expect(page.getByLabel("本机学习记录概览")).toContainText(
    "完成课程0 / 288",
  );
  await selectBackup(page);
  await page.getByRole("button", { name: "确认合并记录", exact: true }).click();
  await expect(page.getByLabel("本机学习记录概览")).toContainText(
    "完成课程1 / 288",
  );
  await selectBackup(page);
  await expect(page.getByText(/3 条冲突保留本机/)).toBeVisible();
  await expect(
    page.getByText(/将新增 0 条课程记录、0 条项目记录/),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/atelier-backup.png",
    animations: "disabled",
    fullPage: true,
  });
});
for (const width of [320, 768, 1440])
  test(`discovery, comparison, library and backup fit ${width}px in both themes`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await importFixture(page);
    for (const theme of ["light", "dark"]) {
      if (theme === "dark")
        await page
          .getByRole("button", { name: "切换深色主题", exact: true })
          .click();
      for (const route of [
        "/courses?q=函数&language=javascript&level=基础",
        "/compare?concept=错误处理&a=rust&b=php",
        "/library",
        "/settings",
      ]) {
        await page.goto(route);
        await expect(page.locator("main h1")).toBeVisible();
        await expect
          .poll(() =>
            page.evaluate(
              () => document.documentElement.scrollWidth - innerWidth,
            ),
          )
          .toBeLessThanOrEqual(0);
        if (route === "/library")
          await expect(page.locator('main a[href^="/learn/"]')).toHaveCount(3);
        if (route === "/settings") await selectBackup(page);
        const name = route.split("?")[0].slice(1);
        await page.screenshot({
          path: `test-results/atelier-${name}-${width}-${theme}.png`,
          animations: "disabled",
          fullPage: true,
        });
      }
    }
    expect(errors).toEqual([]);
  });
