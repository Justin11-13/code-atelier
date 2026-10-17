import { expect, test, type Page } from "@playwright/test";

async function importRecords(
  page: Page,
  lessons: Record<string, { completion: "passed" | "self"; updatedAt: number }>,
) {
  await page.goto("/settings");
  await page.getByLabel("导入学习数据").setInputFiles({
    name: "progress.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        lessons,
        projects: {
          "python-guided": {
            drafts: {},
            steps: [0],
            complete: false,
            updatedAt: 1,
          },
        },
      }),
    ),
  });
  await page.getByRole("button", { name: "确认合并记录" }).click();
  await expect(page.getByRole("status")).toContainText("导入完成");
}

test("learning map uses real progress, distinguishes completion and recommends the next lesson", async ({
  page,
}) => {
  await importRecords(page, {
    "python-01": { completion: "passed", updatedAt: 1 },
    "python-02": { completion: "self", updatedAt: 2 },
  });
  await page.goto("/tracks/python");
  const progress = page.getByRole("progressbar", { name: "路线完成进度" });
  await expect(progress).toHaveAttribute("aria-valuenow", "2");
  await expect(progress).toHaveAttribute(
    "aria-valuetext",
    "2 / 24 已完成，1 自动通过，1 自评完成",
  );
  await expect(page.locator('main a[href="/learn/python/1"]')).toContainText(
    "自动通过",
  );
  await expect(page.locator('main a[href="/learn/python/2"]')).toContainText(
    "自评完成",
  );
  await expect(
    page.getByRole("link", { name: "继续学习", exact: true }),
  ).toHaveAttribute("href", "/learn/python/3");
  await expect(
    page.locator('a[href="/projects/python/python-guided"]'),
  ).toContainText("1 / 4 步已完成");
  await expect(page.locator('#path-foundation a[href^="/learn/"]')).toHaveCount(
    12,
  );
  await expect(page.locator('#path-advanced a[href^="/learn/"]')).toHaveCount(
    12,
  );
  await page
    .getByRole("navigation", { name: "学习阶段" })
    .getByRole("link", { name: /进阶/ })
    .click();
  await expect(page).toHaveURL(/#path-advanced$/);
  await expect(
    page.getByRole("heading", { name: "连接概念，走向进阶", exact: true }),
  ).toBeInViewport();
  await page.locator('#path-advanced a[href="/learn/python/24"]').click();
  await expect(page).toHaveURL("/learn/python/24");
});

test("a completed route offers a review instead of a fake next lesson", async ({
  page,
}) => {
  await importRecords(
    page,
    Object.fromEntries(
      Array.from({ length: 24 }, (_, i) => [
        `python-${String(i + 1).padStart(2, "0")}`,
        { completion: "self" as const, updatedAt: i + 1 },
      ]),
    ),
  );
  await page.goto("/tracks/python");
  await expect(
    page.getByRole("progressbar", { name: "路线完成进度" }),
  ).toHaveAttribute("aria-valuenow", "24");
  await expect(
    page.getByRole("link", { name: "回顾课程", exact: true }),
  ).toHaveAttribute("href", "/learn/python/1");
  await expect(page.getByText("下一课", { exact: true })).toHaveCount(0);
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "开始项目", exact: true }),
  ).toHaveAttribute("href", "/projects/python/python-guided");
});

test("focus mode expands reading height, persists and keeps navigation available outside lessons", async ({ page }) => {
  await page.goto("/learn/python/1");
  await expect(page.locator(".editorMode")).toBeAttached();
  const main = page.locator("[data-workspace-main]");
  const reading = page.locator("#lesson-reading");
  const before = (await reading.boundingBox())!.height;
  const focus = page.getByRole("button", { name: "专注模式", exact: true });
  await focus.click();
  await expect(focus).toHaveAttribute("aria-pressed", "true");
  await expect(main).toHaveCSS("margin-left", "0px");
  await expect.poll(async () => (await reading.boundingBox())!.height).toBeGreaterThan(before);
  await expect(page.locator("[data-floating-dock]")).toHaveAttribute("data-compact", "true");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page.getByRole("textbox", { name: "代码编辑器", exact: true }).fill('print("focused draft")');
  await page.reload();
  await expect(focus).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "代码编辑器", exact: true })).toHaveValue('print("focused draft")');
  await page.getByRole("navigation", { name: "主要导航" }).getByRole("link", { name: "学习概览", exact: true }).click();
  await expect(page.locator("[data-floating-dock]")).toHaveAttribute("data-compact", "false");
  await expect(focus).toHaveCount(0);
  await page.goto("/learn/python/1");
  await focus.click();
  await expect(page.locator("[data-floating-dock]")).toHaveAttribute("data-compact", "false");
});

test("collapsed stdin, real Monaco shortcuts and output copying work together", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/learn/javascript/1");
  const input = page.getByLabel("标准输入", { exact: true });
  await expect(input).not.toBeVisible();
  const details = page.locator("details").filter({ has: input });
  await details.locator("summary").click();
  await input.fill("Ada");
  await details.locator("summary").click();
  await expect(input).not.toBeVisible();
  await expect(details.locator("summary")).toContainText("1 行输入");
  const editor = page.getByRole("textbox", { name: "代码编辑器", exact: true });
  await expect(page.locator(".editorMode")).toBeVisible();
  await editor.press("ControlOrMeta+a");
  await page.keyboard.insertText("console.log(readline())");
  await editor.press("Control+Enter");
  await expect(page.getByTestId("run-output")).toContainText("Ada");
  await page.getByRole("button", { name: "复制输出", exact: true }).click();
  await expect
    .poll(() =>
      page.evaluate(async () =>
        (await navigator.clipboard.readText()).replace(/\r\n/g, "\n"),
      ),
    )
    .toBe("Ada\n");
  await expect(page.getByRole("status")).toContainText("输出已复制");
  await editor.press("Meta+Enter");
  await expect(page.getByTestId("run-output")).toContainText("Ada");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await expect(editor).toHaveValue("console.log(readline())");
});

for (const width of [1440, 768, 390, 320]) {
  test(`learning map and focus mode remain usable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width,
      height: width === 768 ? 1024 : width === 390 ? 844 : 900,
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/tracks/python");
    for (const theme of ["light", "dark"]) {
      if (theme === "dark")
        await page.getByRole("button", { name: "切换深色主题" }).click();
      await expect(
        page.getByRole("heading", { name: "Python", exact: true }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
      const projects = page.locator('#path-projects a[href^="/projects/"]');
      const heights = await projects.evaluateAll((items) =>
        items.map((el) => el.getBoundingClientRect().height),
      );
      expect(Math.abs(heights[0] - heights[1])).toBeLessThanOrEqual(1);
      await page.screenshot({
        path: `test-results/learning-map-${theme}-${width}.png`,
        animations: "disabled",
      });
    }
    await page.goto("/learn/python/1");
    const focus = page.getByRole("button", { name: "专注模式", exact: true });
    await focus.click();
    await expect(focus).toHaveAttribute("aria-pressed", "true");
    // Course content is lazy; wait for the workbench before deciding whether its
    // responsive tab is visible. A missing tab during loading is not desktop mode.
    await expect(page.locator(".editorMode")).toBeAttached();
    const tab = page.getByRole("tab", { name: "代码", exact: true });
    if (await tab.isVisible()) await tab.click();
    await expect(page.locator(".editorMode")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await page.screenshot({
      path: `test-results/focused-workbench-${width}.png`,
      animations: "disabled",
    });
    await focus.click();
    await expect(page.locator("[data-floating-dock]")).toHaveAttribute("data-compact", "false");
    await expect(page.getByRole("navigation", { name: "主要导航" })).toBeVisible();
    await page.getByRole("button", { name: "更多导航", exact: true }).click();
    const more = page.getByRole("dialog", { name: "更多导航", exact: true });
    await expect(more).toBeVisible();
    await more.getByRole("button", { name: "关闭更多导航", exact: true }).click();
    await expect(more).not.toBeVisible();
    expect(errors).toEqual([]);
  });
}
