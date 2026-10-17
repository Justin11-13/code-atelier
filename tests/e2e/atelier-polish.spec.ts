import { expect, test, type Page } from "@playwright/test";
const connection = {
  configured: true,
  provider: "codex",
  model: "",
  providers: [
    { id: "codex", installed: true, version: "test" },
    { id: "claude", installed: true, version: "test" },
  ],
};
async function mock(
  page: Page,
  reply?: (data: Record<string, unknown>, count: number) => Promise<string>,
) {
  let count = 0;
  await page.route("**/api/assistant/**", async (route) => {
    if (route.request().url().endsWith("config")) {
      await route.fulfill({ json: connection });
      return;
    }
    const answer = await (reply?.(route.request().postDataJSON(), ++count) ??
      Promise.resolve(
        "## 为什么\n\n- 第一条原因\n- 第二条原因\n\n| 写法 | 含义 |\n|---|---|\n| 字符串 | 文字 |\n| 变量 | 值 |\n\n```python\nprint('hi')\n```",
      ));
    try {
      await route.fulfill({
        json: { answer, provider: "codex", truncated: false },
      });
    } catch {
      /* A cancelled route can have already disappeared. */
    }
  });
}
test("docked tutor leaves code usable, persists preference and returns to a modal on mobile", async ({
  page,
}) => {
  await mock(page);
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  await dialog.getByRole("button", { name: "并排学习", exact: true }).click();
  await expect(dialog).not.toHaveAttribute("aria-modal", "true");
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await page.getByRole("tab", { name: "代码", exact: true }).click();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  const editor = page.getByRole("textbox", { name: "代码编辑器", exact: true });
  await editor.fill('print("alongside")');
  const codeBounds = (await page.locator("#lesson-code").boundingBox())!,
    chatBounds = (await dialog.boundingBox())!;
  expect(codeBounds.x + codeBounds.width).toBeLessThan(chatBounds.x);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("alongside", {
    timeout: 60000,
  });
  await page.reload();
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  await expect(dialog).not.toHaveAttribute("aria-modal", "true");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "打开 AI 助教" }),
  ).toBeFocused();
});
test("answers use headings, lists and tables, keep full visible history and copy complete text", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const payloads: { messages: { role: string; content: string }[] }[] = [];
  await mock(page, async (data) => {
    payloads.push(data as (typeof payloads)[number]);
    return "## 关键区别\n\n- 有引号是字符串\n- 无引号读取变量\n\n| 写法 | 作用 |\n|---|---|\n| print | 输出 |\n\n```python\nprint('hi')\n```";
  });
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" }),
    input = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
  for (let i = 0; i < 8; i++) {
    await input.fill("提问 " + i);
    await dialog.getByRole("button", { name: "发送问题", exact: true }).click();
    await expect(dialog.getByRole("button", { name: "复制回答" })).toHaveCount(
      i + 1,
    );
  }
  await expect(
    dialog.getByRole("heading", { name: "关键区别", exact: true }),
  ).toHaveCount(8);
  await expect(dialog.getByRole("list")).toHaveCount(8);
  await expect(dialog.getByRole("table")).toHaveCount(8);
  await expect(dialog.getByText("提问 0", { exact: true })).toHaveCount(1);
  expect(payloads.at(-1)!.messages.length).toBeLessThanOrEqual(12);
  await dialog.getByRole("button", { name: "复制回答" }).last().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "## 关键区别",
  );
  await expect(
    dialog.getByText("AI 助教 · Codex", { exact: true }),
  ).toHaveCount(8);
});
test("a pending answer does not erase the next draft or pull the reader away from older text", async ({
  page,
}) => {
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  await mock(page, async (_data, count) => {
    if (count === 2) await delayed;
    return Array.from(
      { length: 20 },
      (_, i) => `第 ${i + 1} 段：先理解变量，再运行观察结果。`,
    ).join("\n\n");
  });
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" }),
    input = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
  await input.fill("第一问");
  await dialog.getByRole("button", { name: "发送问题", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "复制回答" })).toHaveCount(1);
  await input.fill("第二问");
  await dialog.getByRole("button", { name: "发送问题", exact: true }).click();
  await input.fill("先写下第三问");
  const scroller = dialog.locator('[class*="scroll_"]');
  await scroller.evaluate((element) => {
    element.scrollTop = 0;
    element.dispatchEvent(new Event("scroll"));
  });
  release();
  await expect(dialog.getByRole("button", { name: "复制回答" })).toHaveCount(2);
  await expect(input).toHaveValue("先写下第三问");
  expect(await scroller.evaluate((element) => element.scrollTop)).toBeLessThan(
    20,
  );
  await dialog
    .getByRole("button", { name: "回到最新回答", exact: true })
    .click();
  await expect
    .poll(() =>
      scroller.evaluate(
        (element) =>
          element.scrollHeight - element.scrollTop - element.clientHeight,
      ),
    )
    .toBeLessThan(75);
});
test("context preview uses human labels and restores code when its checkbox is re-enabled", async ({
  page,
}) => {
  await mock(page);
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill('print("preview")');
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  await dialog.getByText("随问题附带的上下文", { exact: true }).click();
  await expect(dialog.getByText("代码草稿", { exact: true })).toBeVisible();
  const code = dialog.getByRole("checkbox", {
    name: "当前代码与标准输入",
    exact: true,
  });
  await code.uncheck();
  await expect(dialog.getByText("代码草稿", { exact: true })).toHaveCount(0);
  await code.check();
  await expect(dialog.getByText("代码草稿", { exact: true }).locator("..").locator("pre")).toHaveText('print("preview")');
});
test("reading navigation and font preferences remain accessible, and quiz progress reflects correct answers", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn/python/1");
  const nav = page.getByRole("navigation", { name: "本课阅读导航" });
  await nav.getByRole("link", { name: "检查", exact: true }).click();
  await expect(page.locator("#lesson-quiz")).toBeFocused();
  await page
    .getByRole("link", { name: "第 5 题：未作答", exact: true })
    .click();
  await expect(page.locator("#python-01-q5")).toBeFocused();
  await page
    .locator("#python-01-q5")
    .getByRole("button", { name: /B 把字符串/ })
    .click();
  await expect(
    page.getByRole("link", { name: "第 5 题：已掌握", exact: true }),
  ).toBeVisible();
  await nav.getByLabel("阅读字号设置").click();
  await nav.getByRole("button", { name: "增大阅读字号", exact: true }).click();
  await nav.getByRole("button", { name: "增大阅读字号", exact: true }).click();
  await expect(page.locator("#lesson-theory > p").first()).toHaveCSS(
    "font-size",
    "18px",
  );
  await expect(page.getByRole("region", { name: "代码逐段讲解" }).locator("li p").first()).toHaveCSS("font-size", "18px");
  await page.keyboard.press("Escape");
  await expect(nav.getByLabel("阅读字号设置")).toBeFocused();
  await page.reload();
  await expect(page.locator("#lesson-theory > p").first()).toHaveCSS(
    "font-size",
    "18px",
  );
});
test("exercise feedback highlights the first real difference and never presents old output as a new pass", async ({
  page,
}) => {
  await page.goto("/learn/javascript/1");
  await page.getByRole("button", { name: "动手练习", exact: true }).click();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  const editor = page.getByRole("textbox", { name: "代码编辑器", exact: true });
  await editor.fill('console.log(" Hello, Code Atelier!")');
  await page.getByRole("button", { name: "运行并检查", exact: true }).click();
  const output = page.getByTestId("run-output");
  await expect(output).toContainText("首处差异 · 第 1 行，第 1 列");
  await output.getByRole("button", { name: "显示空白符", exact: true }).click();
  await expect(output.locator("mark").first()).toHaveText("·");
  await editor.fill('console.log("Hello, Code Atelier!")');
  await expect(output).toContainText("代码或输入已修改");
  await expect(
    output.getByRole("button", { name: "显示空白符", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "运行并检查", exact: true }).click();
  await expect(output).toContainText("测试通过");
  await editor.fill('console.log("new draft")');
  await expect(output).not.toContainText("测试通过");
  await expect(output).toContainText("重新运行后会更新");
  await expect(page.getByRole("link", { name: /继续下一课/ })).toHaveCount(0);
});
test("tutor preserves unmatched Markdown characters and a next draft during retry", async ({
  page,
}) => {
  let attempts = 0;
  await page.route("**/api/assistant/config", (route) =>
    route.fulfill({ json: connection }),
  );
  await page.route("**/api/assistant/chat", async (route) => {
    attempts++;
    if (attempts === 1)
      await route.fulfill({ status: 503, json: { error: "暂时不可用" } });
    else
      await route.fulfill({
        json: {
          answer: "`unclosed\n\n**unfinished",
          provider: "codex",
          truncated: false,
        },
      });
  });
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  const input = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
  await input.fill("第一问");
  await dialog.getByRole("button", { name: "发送问题", exact: true }).click();
  await expect(dialog).toContainText("暂时不可用");
  await input.fill("下一问的草稿");
  await dialog
    .getByRole("button", { name: "重试上一问题", exact: true })
    .click();
  await expect(dialog.getByText("`unclosed", { exact: true })).toBeVisible();
  await expect(dialog.getByText("**unfinished", { exact: true })).toBeVisible();
  await expect(input).toHaveValue("下一问的草稿");
});
test("a short mobile screen keeps the tutor composer reachable with context expanded", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 480 });
  await mock(page);
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  await dialog.getByText("随问题附带的上下文", { exact: true }).click();
  const input = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
  await input.fill("第一行\n第二行\n第三行\n第四行\n第五行\n第六行");
  await expect(input).toBeInViewport();
  await input.press("Control+End");
  await dialog.getByRole("button", { name: "发送问题", exact: true }).click();
  await expect(
    dialog.getByRole("button", { name: "复制回答", exact: true }),
  ).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
for (const width of [320, 390, 1280, 1440, 1920])
  test(`reading and docked tutor fit ${width}px without horizontal overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await mock(page);
    await page.goto("/learn/python/1");
    await expect(
      page.getByRole("navigation", { name: "本课阅读导航" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "打开 AI 助教" }).click();
    const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
    if (width >= 1280)
      await dialog
        .getByRole("button", { name: "并排学习", exact: true })
        .click();
    await expect
      .poll(async () => {
        const bounds = (await dialog.boundingBox())!;
        return bounds.x + bounds.width;
      })
      .toBeLessThanOrEqual(width + 1);
    if (width <= 390) {
      await page.keyboard.press("Escape");
      const nav = page.getByRole("navigation", { name: "本课阅读导航" });
      for (const target of await nav.getByRole("link").all()) {
        const bounds = (await target.boundingBox())!;
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
      }
      const dot = page.getByRole("link", {
        name: "第 1 题：未作答",
        exact: true,
      });
      expect((await dot.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.getByRole("button", { name: "打开 AI 助教" }).click();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/atelier-reading-${width}.png`,
      animations: "disabled",
    });
  });
