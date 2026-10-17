import { expect, test } from "@playwright/test";

for (const width of [1181, 1440, 1920]) {
  for (const kind of ["lesson", "practice"] as const) {
    test(`${kind} panes share visible boundaries and scroll independently at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(kind === "lesson" ? "/learn/python/1" : "/practice/python-intern");
      const left = kind === "lesson" ? page.locator("#lesson-reading") : page.getByRole("region", { name: "进阶题任务与理论" });
      const right = kind === "lesson" ? page.locator("#lesson-code") : page.getByRole("complementary", { name: "进阶题实现与自测" });
      await expect(page.locator(".editorMode")).toBeVisible();
      const beforeLeft = (await left.boundingBox())!;
      const beforeRight = (await right.boundingBox())!;
      expect(Math.abs(beforeLeft.y - beforeRight.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(beforeLeft.y + beforeLeft.height - beforeRight.y - beforeRight.height)).toBeLessThanOrEqual(1);
      expect(beforeLeft.y + beforeLeft.height).toBeLessThanOrEqual(900);
      expect(await left.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
      const windowTop = await page.evaluate(() => scrollY);
      await left.focus();
      await page.keyboard.press("PageDown");
      await expect.poll(() => left.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
      expect(await page.evaluate(() => scrollY)).toBe(windowTop);
      expect(await right.boundingBox()).toEqual(beforeRight);

      if (kind === "lesson") {
        const nav = page.getByRole("navigation", { name: "本课阅读导航" });
        await nav.getByRole("link", { name: "检查", exact: true }).click();
        await page.getByRole("link", { name: "第 5 题：未作答", exact: true }).click();
        await expect(page.locator("#python-01-q5")).toBeFocused();
        await page.getByRole("navigation", { name: "本课阅读导航" }).getByRole("link", { name: "笔记", exact: true }).click();
        await expect(page.locator("#lesson-notes")).toBeFocused();
        await page.getByLabel("课程笔记", { exact: true }).fill("独立滚动面板内仍可保存笔记。");
        const next = page.getByRole("navigation", { name: "课程翻页" }).getByRole("link", { name: "下一课", exact: true });
        await next.focus();
        await expect(next).toBeInViewport();
        await page.getByRole("navigation", { name: "本课阅读导航" }).getByRole("link", { name: "讲解", exact: true }).click();
        await expect(page.locator("#lesson-concept")).toBeFocused();
      } else {
        const answer = page.getByLabel("进阶题作答", { exact: true });
        await answer.fill("独立滚动面板内仍可解释边界与测试策略。");
        const rubric = page.getByRole("group", { name: "本题评分要点" });
        await rubric.getByRole("checkbox").last().check();
        await expect(rubric.getByRole("checkbox").last()).toBeChecked();
      }
      if (width === 1440) {
        const readingTop = await left.evaluate((element) => element.scrollTop);
        await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
        const editor = page.getByRole("textbox", { name: kind === "lesson" ? "代码编辑器" : "进阶代码编辑器", exact: true });
        await editor.fill('raise ValueError("scroll pane error is reachable")');
        await page.getByRole("button", { name: kind === "lesson" ? "运行代码" : "运行自测", exact: true }).click();
        const output = kind === "lesson" ? page.getByTestId("run-output") : page.getByRole("log", { name: "进阶自测输出" });
        await expect(output).toContainText("scroll pane error is reachable", { timeout: 60000 });
        await output.scrollIntoViewIfNeeded();
        await expect(output).toBeInViewport();
        expect(await left.evaluate((element) => element.scrollTop)).toBe(readingTop);
      }
      expect(Math.abs((await left.boundingBox())!.height - (await right.boundingBox())!.height)).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}

test("short desktop windows retain usable scroll panes and mobile restores its natural flow", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto("/learn/python/1");
  const reading = page.locator("#lesson-reading");
  const code = page.locator("#lesson-code");
  await expect(page.locator(".editorMode")).toBeVisible();
  expect((await reading.boundingBox())!.height).toBeGreaterThanOrEqual(280);
  const dockTop = (await page.locator("[data-floating-dock]").boundingBox())!.y;
  const bounds = (await reading.boundingBox())!;
  expect(bounds.y + bounds.height).toBeLessThan(dockTop);
  expect(Math.abs((await reading.boundingBox())!.height - (await code.boundingBox())!.height)).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(reading).toHaveCSS("overflow-y", "visible");
  await page.getByRole("tab", { name: "代码", exact: true }).click();
  await page.getByRole("textbox", { name: "代码编辑器", exact: true }).fill('print("mobile draft")');
  await page.getByRole("tab", { name: "讲解", exact: true }).click();
  await page.getByRole("navigation", { name: "本课阅读导航" }).getByRole("link", { name: "笔记", exact: true }).click();
  await page.getByLabel("课程笔记", { exact: true }).fill("手机阅读保持自然流动。");
  await page.goto("/practice/python-intern");
  await expect(page.getByRole("region", { name: "进阶题任务与理论" })).toHaveCSS("display", "contents");
  await page.getByLabel("进阶题作答", { exact: true }).fill("手机进阶作答仍可直接编辑。");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("lesson reading preferences stay usable when localStorage is blocked", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Storage blocked", "SecurityError"); } });
  });
  await page.goto("/learn/python/1");
  const nav = page.getByRole("navigation", { name: "本课阅读导航" });
  await nav.getByLabel("阅读字号设置").click();
  await nav.getByRole("button", { name: "增大阅读字号", exact: true }).click();
  await expect(page.locator("#lesson-theory > p").first()).toHaveCSS("font-size", "17px");
  expect(errors).toEqual([]);
});

test("focus and docked tutor modes preserve the wide frame and the existing narrow tabs", async ({ page }) => {
  await page.route("**/api/assistant/config", (route) => route.fulfill({ json: {
    configured: true, provider: "codex", model: "", providers: [
      { id: "codex", installed: true, version: "test" },
      { id: "claude", installed: true, version: "test" },
    ],
  } }));
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "专注模式", exact: true }).click();
  await expect(page.locator("[data-workspace-main]")).toHaveCSS("margin-left", "0px");
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  const tutor = page.getByRole("dialog", { name: "课内 AI 助教" });
  await tutor.getByRole("button", { name: "并排学习", exact: true }).click();
  const reading = page.locator("#lesson-reading"), code = page.locator("#lesson-code");
  await expect(reading).toHaveCSS("overflow-y", "auto");
  await expect.poll(async () => Math.abs((await reading.boundingBox())!.height - (await code.boundingBox())!.height)).toBeLessThanOrEqual(1);
  const codeBounds = (await code.boundingBox())!, tutorBounds = (await tutor.boundingBox())!;
  expect(codeBounds.x + codeBounds.width).toBeLessThanOrEqual(tutorBounds.x);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("tab", { name: "代码", exact: true }).click();
  await expect(reading).toBeHidden();
  await expect(page.getByRole("button", { name: "运行代码", exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "讲解", exact: true }).click();
  await expect(reading).toHaveCSS("overflow-y", "visible");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
