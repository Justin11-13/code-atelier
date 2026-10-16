import { expect, test } from "@playwright/test";

test("ice-blue Monaco keeps edits through theme changes and runs real Python", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/learn/python/1");
  const background = page
    .locator(".monaco-editor .monaco-editor-background")
    .first();
  await expect(background).toHaveCSS("background-color", "rgb(246, 250, 255)");
  await expect(page.locator(".monaco-editor .margin")).toHaveCSS(
    "background-color",
    "rgb(246, 250, 255)",
  );
  const editor = page.getByRole("textbox", { name: "代码编辑器", exact: true });
  await editor.press("ControlOrMeta+a");
  await page.keyboard.insertText('print("Ice blue Python")');
  await page.getByRole("button", { name: "切换深色主题" }).click();
  await expect(background).toHaveCSS("background-color", "rgb(20, 20, 20)");
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText(
    "Ice blue Python",
    { timeout: 60000 },
  );
  await page.getByRole("button", { name: "切换浅色主题" }).click();
  await expect(background).toHaveCSS("background-color", "rgb(246, 250, 255)");
  const reading = page.locator("#lesson-reading");
  const initialWidth = (await reading.boundingBox())!.width;
  await page
    .getByRole("separator", { name: "调整阅读区宽度" })
    .press("Shift+ArrowLeft");
  await expect
    .poll(async () => (await reading.boundingBox())!.width)
    .toBeLessThan(initialWidth);
  await page.screenshot({
    path: "test-results/python-workbench-desktop.png",
    animations: "disabled",
  });
  await page.reload();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await expect(editor).toHaveValue('print("Ice blue Python")');
  await page.goto("/projects/python/python-guided");
  await expect(background).toHaveCSS("background-color", "rgb(246, 250, 255)");
  expect(errors).toEqual([]);
});

test("lesson directory traps keyboard focus and returns it when dismissed", async ({
  page,
}) => {
  await page.goto("/learn/python/1");
  const trigger = page.getByRole("button", { name: "课程目录", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Python 课程目录" });
  const close = dialog.getByRole("button", { name: "关闭课程目录" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("link").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("link").filter({ hasText: "02" }).click();
  await expect(page).toHaveURL("/learn/python/2");
  await expect(dialog).not.toBeVisible();
});

test("mobile tabs preserve separate drafts, expose results and respect reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/python/1");
  const codeTab = page.getByRole("tab", { name: "代码", exact: true });
  await codeTab.click();
  await codeTab.press("ControlOrMeta+Home");
  await expect(codeTab).toHaveAttribute("aria-selected", "true");
  const editor = page.getByRole("textbox", { name: "代码编辑器", exact: true });
  await editor.fill('print("my example")');
  await page.getByRole("button", { name: "动手练习", exact: true }).click();
  await editor.fill('print("Hello, Code Atelier!")');
  await page.getByRole("button", { name: "运行并检查" }).click();
  await page.getByRole("tab", { name: "结果", exact: true }).click();
  await expect(editor).not.toBeVisible();
  await expect(page.getByTestId("run-output")).toContainText("测试通过", {
    timeout: 60000,
  });
  await page.screenshot({
    path: "test-results/python-mobile-result.png",
    animations: "disabled",
  });
  const resultTab = page.getByRole("tab", { name: "结果", exact: true });
  await resultTab.press("ArrowLeft");
  await expect(codeTab).toBeFocused();
  await expect(editor).toHaveValue('print("Hello, Code Atelier!")');
  await page.getByRole("button", { name: "示例", exact: true }).click();
  await expect(editor).toHaveValue('print("my example")');
  await page.emulateMedia({ reducedMotion: "reduce" });
  const tablist = page.getByRole("tablist", { name: "学习区域" });
  expect(
    await tablist.evaluate(
      (el) => getComputedStyle(el, "::before").transitionDuration,
    ),
  ).toBe("0s");
  await codeTab.press("Home");
  await expect(page.getByRole("tab", { name: "讲解" })).toBeFocused();
  await page.getByRole("button", { name: "查看提示 0/3" }).click();
  await expect(page.getByText("提示 1", { exact: true })).toBeVisible();
  const solution = page
    .locator("details")
    .filter({ has: page.getByText("参考实现与解析", { exact: true }) });
  await solution.locator("summary").click();
  await expect(solution).toHaveAttribute("open", "");
  await solution.locator("summary").click();
  await expect(solution).not.toHaveAttribute("open", "");
});

for (const width of [1440, 768, 390]) {
  test(`workbench light and dark layouts fit ${width}px`, async ({ page }) => {
    await page.setViewportSize({
      width,
      height: width === 768 ? 1024 : width === 390 ? 844 : 900,
    });
    await page.goto("/learn/python/1");
    for (const theme of ["light", "dark"]) {
      if (theme === "dark")
        await page.getByRole("button", { name: "切换深色主题" }).click();
      const readingTab = page.getByRole("tab", { name: "讲解", exact: true });
      if (await readingTab.isVisible()) await readingTab.click();
      await expect(
        page.getByRole("heading", {
          name: "第一行代码与标准输出",
          level: 1,
          exact: true,
        }),
      ).toBeVisible();
      await page.screenshot({
        path: `test-results/python-${theme}-reading-${width}.png`,
        animations: "disabled",
      });
      const codeTab = page.getByRole("tab", { name: "代码", exact: true });
      if (await codeTab.isVisible()) await codeTab.click();
      await expect(page.locator(".editorMode")).toBeVisible();
      await expect(
        page.getByRole("button", { name: "运行代码", exact: true }),
      ).toBeVisible();
      const plain = page.locator("textarea.plainEditor");
      if (width === 390)
        await expect(plain).toHaveCSS(
          "background-color",
          theme === "light" ? "rgb(246, 250, 255)" : "rgb(20, 20, 20)",
        );
      await page.screenshot({
        path: `test-results/python-${theme}-code-${width}.png`,
        animations: "disabled",
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
      await expect(
        page.getByRole("button", { name: "关闭导航", exact: true }),
      ).not.toBeVisible();
    }
  });
}
