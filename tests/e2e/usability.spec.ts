import { expect, test, type Page } from "@playwright/test";

async function plainEditor(page: Page) {
  await expect(page.locator(".editorMode")).toBeVisible();
  const plain = page.getByRole("button", { name: "纯文本模式", exact: true });
  if (await plain.isVisible()) await plain.click();
  return page.getByRole("textbox", { name: "代码编辑器", exact: true });
}

test("mobile learner can move directly from explanation to exercise and next lesson", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "开始这道练习", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "代码", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("button", { name: "动手练习", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const editor = await plainEditor(page);
  await expect(editor).toBeFocused();
  await editor.fill('print("Hello, Code Atelier!")');
  await editor.press("Control+Enter");
  await expect(page.getByTestId("run-output")).toContainText("测试通过", {
    timeout: 60000,
  });
  await page.getByRole("link", { name: /继续下一课/ }).click();
  await expect(page).toHaveURL("/learn/python/2");
  await expect(page.locator("main")).toBeFocused();
  await expect(page).toHaveTitle(/Python · 第 2 课/);
});

test("restoring code is reversible and undo cannot overwrite subsequent edits", async ({
  page,
}) => {
  await page.goto("/learn/python/1");
  const editor = await plainEditor(page);
  await editor.fill('print("keep my draft")');
  await expect(page.locator("[data-save-state]")).toHaveAttribute(
    "data-save-state",
    "saved",
  );
  await page.getByRole("button", { name: "恢复示例", exact: true }).click();
  await expect(editor).toHaveValue('print("Hello, Python!")');
  await page.getByRole("button", { name: "撤销恢复", exact: true }).click();
  await expect(editor).toHaveValue('print("keep my draft")');
  await page.getByRole("button", { name: "恢复示例", exact: true }).click();
  await editor.fill('print("new idea")');
  await expect(
    page.getByRole("button", { name: "撤销恢复", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator("[data-save-state]")).toHaveAttribute(
    "data-save-state",
    "saved",
  );
  await page.reload();
  await expect(await plainEditor(page)).toHaveValue('print("new idea")');
});

test("manual completion can be undone without losing notes", async ({
  page,
}) => {
  await page.goto("/learn/php/1");
  await page.getByLabel("课程笔记").fill("我的理解仍然要保留。");
  await page
    .getByRole("button", { name: "标记为自评完成", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "已自评完成 · 撤销", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "已自评完成 · 撤销", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "标记为自评完成", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByLabel("课程笔记")).toHaveValue("我的理解仍然要保留。");
  await expect(page.getByRole("status")).toContainText("已撤销自评完成");
});

test("reading divider follows horizontal dragging and accessible keyboard limits", async ({
  page,
}) => {
  await page.goto("/learn/python/1");
  const divider = page.getByRole("separator", { name: "调整阅读区宽度" });
  await expect(divider).toHaveAttribute("aria-valuenow", "51");
  const box = (await divider.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect
    .poll(async () => Number(await divider.getAttribute("aria-valuenow")))
    .toBeGreaterThan(51);
  await divider.press("Home");
  await expect(divider).toHaveAttribute("aria-valuenow", "35");
  await divider.press("ArrowLeft");
  await expect(divider).toHaveAttribute("aria-valuenow", "35");
  await divider.press("End");
  await divider.press("ArrowRight");
  await expect(divider).toHaveAttribute("aria-valuenow", "65");
  await expect(divider).toHaveAttribute(
    "aria-valuetext",
    "阅读区 65%，代码区 35%",
  );
});

test("save failure is visible and never presented as saved", async ({
  page,
}) => {
  await page.addInitScript(() => {
    IDBObjectStore.prototype.put = function () {
      throw new DOMException("storage full fixture", "QuotaExceededError");
    };
  });
  await page.goto("/learn/python/1");
  await expect(page.getByRole("alert")).toContainText("保存失败");
  await expect(page.locator("[data-save-state]")).toHaveAttribute(
    "data-save-state",
    "error",
  );
  await expect(page.locator("[data-save-state]")).toContainText("暂未保存");
  const editor = await plainEditor(page);
  await editor.fill('print("still editable")');
  await expect(editor).toHaveValue('print("still editable")');
  await expect(page.locator("[data-save-state]")).toContainText("暂未保存");
  await page.getByRole("link", { name: "导出当前数据", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "导出 JSON 备份", exact: true }),
  ).toBeEnabled();
});

test("mobile navigation traps focus, supports Escape and adapts to a wider viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const open = page.getByRole("button", { name: "打开导航", exact: true });
  await open.click();
  const dialog = page.getByRole("dialog", { name: "学习导航", exact: true });
  const close = dialog.getByRole("button", { name: "关闭导航", exact: true });
  await expect(close).toBeFocused();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("link").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(open).toBeFocused();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await open.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole("dialog", { name: "学习导航" })).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "主要导航" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "关闭导航", exact: true }),
  ).not.toBeVisible();
});

test("search filters survive back navigation and typing does not fill history", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "探索所有课程", exact: true }).click();
  await page.getByLabel("搜索课程", { exact: true }).fill("  闭包  ");
  await page.getByLabel("筛选语言").selectOption("javascript");
  await page.getByLabel("筛选难度").selectOption("进阶");
  await page
    .getByRole("heading", { name: "词法作用域与闭包", exact: true })
    .click();
  await expect(page).toHaveURL("/learn/javascript/14");
  await page.goBack();
  await expect(page.getByLabel("筛选语言")).toHaveValue("javascript");
  await expect(page.getByLabel("筛选难度")).toHaveValue("进阶");
  await expect(page.getByLabel("搜索课程", { exact: true })).toHaveValue(
    "  闭包  ",
  );
  await page
    .getByLabel("搜索课程", { exact: true })
    .fill("no-such-course-438734");
  await page.getByRole("button", { name: "清除全部筛选", exact: true }).click();
  await expect(page.getByLabel("搜索课程", { exact: true })).toBeFocused();
  await expect(page.getByLabel("筛选语言")).toHaveValue("all");
  await expect(page.locator('main a[href^="/tracks/"]')).toHaveCount(12);
  await page.goBack();
  await expect(page).toHaveURL("/");
});

test("the latest backup selection wins over an older slow file", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = File.prototype.text;
    File.prototype.text = async function () {
      if (this.name === "slow.json")
        await new Promise((resolve) => setTimeout(resolve, 800));
      return original.call(this);
    };
  });
  await page.goto("/settings");
  const input = page.getByLabel("导入学习数据");
  const backup = (name: string, notes: string) => ({
    name,
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        lessons: { "python-01": { notes, updatedAt: 1 } },
        projects: {},
      }),
    ),
  });
  await input.setInputFiles(backup("slow.json", "older"));
  await input.setInputFiles(backup("latest.json", "latest"));
  await page.getByRole("button", { name: "确认合并记录", exact: true }).click();
  await page.waitForTimeout(1000);
  await expect(
    page.getByRole("button", { name: "确认合并记录", exact: true }),
  ).toHaveCount(0);
  await page.goto("/learn/python/1");
  await expect(page.getByLabel("课程笔记")).toHaveValue("latest");
});

test("small-screen touch targets and essential text contrast remain readable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/python/1");
  const targets = [
    page.getByRole("button", { name: "开始这道练习", exact: true }),
    page.getByRole("button", { name: "收藏课程", exact: true }),
    page.getByRole("tab", { name: "代码", exact: true }),
  ];
  for (const target of targets) {
    const box = (await target.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
  await expect(page.locator("#lesson-reading > p").first()).toHaveCSS(
    "font-size",
    "14px",
  );
  for (const theme of ["light", "dark"]) {
    if (theme === "dark")
      await page.getByRole("button", { name: "切换深色主题" }).click();
    const contrast = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      const luminance = (hex: string) => {
        const digits = hex.trim().slice(1);
        const full =
          digits.length === 3
            ? digits
                .split("")
                .map((digit) => digit.repeat(2))
                .join("")
            : digits;
        const rgb = full.match(/../g)!.map((channel) => {
          const n = parseInt(channel, 16) / 255;
          return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
        });
        return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
      };
      const foreground = luminance(style.getPropertyValue("--muted"));
      return ["--surface", "--bg", "--ice"].map((key) => {
        const background = luminance(style.getPropertyValue(key));
        return (
          (Math.max(foreground, background) + 0.05) /
          (Math.min(foreground, background) + 0.05)
        );
      });
    });
    for (const ratio of contrast) expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
});
