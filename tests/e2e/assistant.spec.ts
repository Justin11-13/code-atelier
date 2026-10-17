import { expect, test, type Page } from "@playwright/test";

const available = {
  configured: true,
  provider: "codex",
  model: "",
  providers: [
    { id: "codex", installed: true, version: "test Codex" },
    { id: "claude", installed: true, version: "test Claude", models: [{id:"sonnet",label:"Sonnet"},{id:"opus",label:"Opus"}], modelSource:"cli-aliases" },
  ],
};
async function mockAssistant(
  page: Page,
  chat: (
    body: Record<string, unknown>,
    count: number,
  ) => Promise<{ status?: number; body: unknown }>,
) {
  let connection = { ...available },
    count = 0;
  await page.route("**/api/assistant/**", async (route) => {
    if (route.request().url().endsWith("/config")) {
      if (route.request().method() === "POST")
        connection = { ...connection, ...route.request().postDataJSON() };
      await route.fulfill({ json: connection });
      return;
    }
    const response = await chat(route.request().postDataJSON(), ++count);
    try {
      await route.fulfill({
        status: response.status ?? 200,
        json: response.body,
      });
    } catch {
      /* An explicitly cancelled request may no longer have a route. */
    }
  });
}
test("five understanding checks save answers and remain compatible after refresh", async ({
  page,
}) => {
  await page.goto("/learn/python/1");
  const quiz = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: /^理解检查/ }) });
  await expect(quiz.getByRole("heading", { level: 3 })).toHaveCount(5);
  const questions = quiz
    .locator("div")
    .filter({ has: page.getByRole("heading", { level: 3 }) });
  const choices = quiz.locator("button[aria-pressed]");
  for (let i = 0; i < 5; i++) await choices.nth(i * 2).click();
  await expect(
    quiz.getByRole("heading", { name: /5 \/ 5 已答/ }),
  ).toBeVisible();
  await expect(quiz.getByRole("button", { name: "这题问 AI" })).toHaveCount(5);
  expect(await questions.count()).toBeGreaterThanOrEqual(5);
  await page.reload();
  await expect(quiz.locator('button[aria-pressed="true"]')).toHaveCount(5);
  await page.goto("/learn/sql/15");
  await expect(page.getByRole("button", { name: "这题问 AI" })).toHaveCount(5);
});
test("assistant sends current draft, real error, quiz and selected context without screenshots", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const sent: Record<string, unknown>[] = [];
  await mockAssistant(page, async (body) => {
    sent.push(body);
    return {
      body: {
        answer:
          '**先给文字加上引号。**\n```python\nprint("Hello")\n```\n`print` 接收字符串。<img src=x onerror=alert(1)>',
        truncated: false,
      },
    };
  });
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill("print(Hello)");
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("NameError", {
    timeout: 60000,
  });
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill('print("fixed")');
  await page.getByRole("button", { name: "这题问 AI" }).nth(3).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  await expect(dialog.getByText("已附带问题上下文")).toBeVisible();
  await dialog
    .getByRole("textbox", { name: "向 AI 助教提问" })
    .fill("为什么这里需要引号？");
  await dialog.getByRole("button", { name: "发送问题" }).click();
  await expect(
    dialog.getByText("先给文字加上引号。", { exact: true }),
  ).toBeVisible();
  await expect(
    dialog.locator("strong").filter({ hasText: "先给文字加上引号。" }),
  ).toBeVisible();
  await expect(dialog.locator("p code")).toHaveText("print");
  await expect(dialog.locator("img")).toHaveCount(0);
  expect(sent[0].context).toMatchObject({
    code: 'print("fixed")',
    execution: expect.stringContaining("代码或输入已修改"),
    error: expect.stringContaining("NameError"),
    question: expect.stringContaining('print(Hello) 与 print("Hello")'),
  });
  await dialog.getByRole("button", { name: "复制助教代码" }).click();
  expect(
    (await page.evaluate(() => navigator.clipboard.readText())).replace(
      /\r\n/g,
      "\n",
    ),
  ).toBe('print("Hello")');
  await dialog.getByText("随问题附带的上下文", { exact: true }).click();
  await dialog.getByRole("checkbox", { name: /当前代码与标准输入/ }).uncheck();
  await dialog.getByRole("checkbox", { name: /运行输出与错误/ }).uncheck();
  await dialog
    .getByRole("textbox", { name: "向 AI 助教提问" })
    .fill("只解释课程概念");
  await dialog.getByRole("button", { name: "发送问题" }).click();
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1].context).not.toHaveProperty("code");
  expect(sent[1].context).not.toHaveProperty("error");
  await expect(dialog.getByRole("button", { name: "发送问题" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "打开 AI 助教" }),
  ).toBeFocused();
});
test("CLI selection, error retry, cancellation and stale responses remain predictable", async ({
  page,
}) => {
  let release!: () => void;
  const delayed = new Promise<void>((done) => {
    release = done;
  });
  await mockAssistant(page, async (_body, count) => {
    if (count === 1)
      return {
        status: 401,
        body: { error: "Claude Code 尚未登录，请先登录。" },
      };
    if (count === 3) {
      await delayed;
      return { body: { answer: "旧的迟到回答" } };
    }
    return { body: { answer: count === 2 ? "重试后的回答" : "新的正确回答" } };
  });
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  await dialog.getByRole("button", { name: "模型连接设置" }).click();
  await dialog
    .getByRole("combobox", { name: "助教 CLI" })
    .selectOption("claude");
  await dialog.getByRole("combobox", { name: "模型", exact:true }).selectOption("sonnet");
  await dialog.getByRole("button", { name: "保存连接设置" }).click();
  await expect(dialog.getByText("Claude Code CLI · sonnet")).toBeVisible();
  await expect(dialog.locator('input[type="password"]')).toHaveCount(0);
  const input = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
  await input.fill("解释本课");
  await input.press("Enter");
  await expect(dialog.getByRole("alert")).toContainText("尚未登录");
  await dialog.getByRole("button", { name: "重试上一问题" }).click();
  await expect(dialog.getByText("重试后的回答", { exact: true })).toBeVisible();
  await input.fill("等待一个回答");
  await dialog.getByRole("button", { name: "发送问题" }).click();
  await dialog.getByRole("button", { name: "停止 AI 回答" }).click();
  await expect(
    dialog.getByText("已取消等待，可以重试上一问题。"),
  ).toBeVisible();
  await input.fill("新问题");
  await dialog.getByRole("button", { name: "发送问题" }).click();
  await expect(dialog.getByText("新的正确回答", { exact: true })).toBeVisible();
  release();
  await expect(dialog.getByText("旧的迟到回答", { exact: true })).toHaveCount(
    0,
  );
});
for (const width of [1440, 768, 390, 320])
  test(`assistant fits ${width}px, supports keyboard and reduced motion`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width > 1000 ? 900 : 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await mockAssistant(page, async () => ({ body: { answer: "测试回答" } }));
    await page.goto("/learn/python/1");
    await page.getByRole("button", { name: "打开 AI 助教" }).click();
    const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
    await expect(dialog).toBeVisible();
    const bounds = (await dialog.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
    const input = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
    await input.fill("第一行");
    await input.press("Shift+Enter");
    await expect(input).toHaveValue("第一行\n");
    await dialog.getByRole("button", { name: "发送问题" }).focus();
    if (width <= 760) {
      await page.keyboard.press("Tab");
      await expect(dialog.locator("summary").filter({ hasText: "随问题附带的上下文" })).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("checkbox", { name: "发送时自动截图", exact: true })).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("button", { name: "截图预览", exact: true })).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("button", { name: "模型连接设置" })).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(dialog.getByRole("button", { name: "截图预览", exact: true })).toBeFocused();
    } else {
      await expect(dialog).not.toHaveAttribute("aria-modal", "true");
      await dialog.getByRole("group", { name: "拖动助教窗口，方向键移动" }).focus();
      await page.keyboard.press("ArrowLeft");
      await expect(dialog.getByRole("group", { name: "拖动助教窗口，方向键移动" })).toBeFocused();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/assistant-${width}.png`,
      animations: "disabled",
    });
    await dialog.getByRole("button", { name: "关闭助教", exact: true }).click();
    await page.getByRole("button", { name: "切换深色主题" }).click();
    await page.getByRole("button", { name: "打开 AI 助教" }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "模型连接设置" }).click();
    await expect(
      dialog.getByRole("combobox", { name: "模型", exact:true }),
    ).toBeVisible();
    expect(
      await dialog.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/assistant-dark-${width}.png`,
      animations: "disabled",
    });
  });
