import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 1440, height: 900 }, { width: 768, height: 1024 },
  { width: 390, height: 844 }, { width: 320, height: 600 },
  { width: 1440, height: 600 },
]) {
  test(`floating navigation reserves usable content at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/learn/python/1");
    await expect(page.locator(".editorMode")).toBeAttached();
    const header = page.locator("[data-floating-header]");
    const dock = page.locator("[data-floating-dock]");
    const navigation = page.getByRole("navigation", { name: "主要导航" });
    await expect(page.locator("[data-workspace-sidebar]")).toHaveCount(0);
    await expect(navigation.getByRole("link", { name: "探索课程" })).toHaveAttribute("aria-current", "page");
    for (const theme of ["light", "dark"]) {
      if (theme === "dark") await page.getByRole("button", { name: "切换深色主题" }).click();
      const h = (await header.boundingBox())!, d = (await dock.boundingBox())!;
      expect(h.x).toBeGreaterThanOrEqual(12);
      expect(h.width + h.x).toBeLessThanOrEqual(viewport.width - 12);
      expect(d.y + d.height).toBeLessThanOrEqual(viewport.height - 10);
      for (const item of await navigation.locator("a,button").all()) {
        const box = (await item.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (viewport.width > 1000) {
        const reading = (await page.locator("#lesson-reading").boundingBox())!;
        const code = (await page.locator("#lesson-code").boundingBox())!;
        expect(Math.abs(reading.y + reading.height - code.y - code.height)).toBeLessThanOrEqual(1);
        expect(code.y + code.height).toBeLessThan(d.y);
      }
      const orb = (await page.getByRole("button", { name: "打开 AI 助教", exact: true }).boundingBox())!;
      expect(orb.y + orb.height).toBeLessThan(d.y);
    }
    await page.screenshot({ path: `test-results/floating-navigation-${viewport.width}x${viewport.height}.png`, animations: "disabled" });
    if (viewport.width <= 1000) {
      await page.getByRole("tab", { name: "代码", exact: true }).click();
      await page.getByRole("textbox", { name: "代码编辑器", exact: true }).scrollIntoViewIfNeeded();
      await expect(header).toBeInViewport();
      await expect(page.getByRole("tablist", { name: "学习区域" })).toBeInViewport();
    }
  });
}

test("the dock reaches every destination and keeps a single document, history and active location", async ({ page }) => {
  const documents: string[] = [];
  page.on("request", request => { if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents.push(request.url()); });
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "主要导航" });
  const frame = await navigation.elementHandle();
  for (const [label, path] of [["探索课程", "/courses"], ["题库与理论", "/practice"], ["实时 3D 实验室", "/lab/graphics"], ["学习概览", "/"]]) {
    await navigation.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(navigation.getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
    await expect(page.locator("main h1").first()).toBeVisible();
  }
  const more = navigation.getByRole("button", { name: "更多导航", exact: true });
  for (const [label, path] of [["跨语言对照", "/compare"], ["我的收藏与笔记", "/library"], ["设置与数据", "/settings"]]) {
    await more.click();
    const dialog = page.getByRole("dialog", { name: "更多导航", exact: true });
    await expect(page.locator("[data-workspace-main]")).toHaveAttribute("inert", "");
    await dialog.getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(path);
    await expect(dialog).not.toBeVisible();
    await expect(page.locator("main h1").first()).toBeVisible();
    await expect(more).toHaveAttribute("aria-pressed", "true");
  }
  await page.goBack();
  await expect(page).toHaveURL("/library");
  expect(await frame!.evaluate(element => element.isConnected)).toBe(true);
  expect(documents).toHaveLength(1);
});

test("more sheet supports dismissal, focus return, progress and reduced motion", async ({ page }) => {
  await page.goto("/tracks/python");
  const trigger = page.getByRole("button", { name: "更多导航", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "更多导航", exact: true });
  const close = dialog.getByRole("button", { name: "关闭更多导航", exact: true });
  await expect(close).toBeFocused();
  await expect(dialog.getByText("已完成 0 / 288 节课程")).toBeVisible();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("link").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.mouse.click(8, 100);
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await trigger.click();
  expect(await dialog.evaluate(element => getComputedStyle(element).animationName)).toBe("none");
  await close.click();
  await expect(dialog).toHaveCount(0);
});

test("navigation selection animates between destinations and remains aligned after resizing", async ({ page }) => {
  await page.goto("/courses");
  const navigation = page.getByRole("navigation", { name: "主要导航" });
  await navigation.getByRole("link", { name: "学习概览", exact: true }).click();
  await expect(page.locator("main h1")).toHaveText("今天，学点新东西。");
  await navigation.locator("[data-visible]").evaluate(async element => {
    await Promise.allSettled(element.getAnimations().map(animation => animation.finished));
  });
  const positions = await navigation.evaluate(element => {
    const selection = element.querySelector<HTMLElement>("[data-visible]")!;
    const values = [selection.getBoundingClientRect().x];
    element.querySelector<HTMLAnchorElement>('a[href="/courses"]')!.click();
    return new Promise<number[]>(resolve => {
      let start = 0;
      const frame = (time: number) => {
        // Start measuring when React commits the destination, so an initial
        // module download is not confused with the animation's duration.
        if (element.style.getPropertyValue("--dock-index") === "1") {
          if (!start) start = time;
          values.push(selection.getBoundingClientRect().x);
        }
        if (start && time - start >= 450) resolve(values);
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  });
  expect(new Set(positions.map(value => Math.round(value))).size).toBeGreaterThan(2);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const selected = (await navigation.getByRole("link", { name: "探索课程" }).boundingBox())!;
    await expect.poll(async () => {
      const indicator = (await navigation.locator("[data-visible]").boundingBox())!;
      return Math.max(Math.abs(indicator.x - selected.x), Math.abs(indicator.width - selected.width));
    }).toBeLessThanOrEqual(1);
  }
});

test("focus mode, course directory, Python output and saved drafts work with floating chrome", async ({ page }) => {
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  const editor = page.getByRole("textbox", { name: "代码编辑器", exact: true });
  await editor.fill('print("Floating workspace")');
  await expect(page.getByText("已保存到本机", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "专注模式", exact: true }).click();
  await expect(page.locator("[data-floating-header]")).toHaveAttribute("data-compact", "true");
  await expect(page.locator("[data-floating-dock]")).toHaveAttribute("data-compact", "true");
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("Floating workspace", { timeout: 60000 });
  await page.getByTestId("run-output").scrollIntoViewIfNeeded();
  const result = (await page.getByTestId("run-output").boundingBox())!;
  expect(result.y + result.height).toBeLessThan((await page.locator("[data-floating-dock]").boundingBox())!.y);
  const directory = page.getByRole("button", { name: "课程目录", exact: true });
  await directory.click();
  const lessons = page.getByRole("dialog", { name: "Python 课程目录", exact: true });
  expect((await lessons.boundingBox())!.x).toBeLessThan(32);
  await page.keyboard.press("Escape");
  await expect(directory).toBeFocused();
  await page.getByRole("navigation", { name: "主要导航" }).getByRole("link", { name: "探索课程" }).click();
  await expect(page).toHaveURL("/courses");
  await expect(page.getByRole("heading", { name: /找到适合你的学习路线/ })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/learn/python/1");
  await expect(page.locator("#lesson-code")).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await expect(editor).toHaveValue('print("Floating workspace")');
  await expect(page.getByRole("button", { name: "专注模式", exact: true })).toHaveAttribute("aria-pressed", "true");
});
