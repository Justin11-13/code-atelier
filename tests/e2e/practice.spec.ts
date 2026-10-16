import { expect, test, type Page } from "@playwright/test";
import { practiceQuestions, getPractice } from "../../src/content/practice";
test("downloads use valid Java and Rust entry filenames", async ({ page }) => {
  for (const [track, filename] of [
    ["java", "Main.java"],
    ["rust", "main.rs"],
  ]) {
    await page.goto(`/practice/${track}-intern`);
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "下载代码", exact: true }).click();
    expect((await download).suggestedFilename()).toBe(filename);
  }
});
async function plain(page: Page) {
  const button = page.getByRole("button", { name: "纯文本模式", exact: true });
  await expect(page.locator(".editorMode")).toBeVisible();
  if (await button.isVisible()) await button.click();
  return page.getByRole("textbox", { name: "进阶代码编辑器", exact: true });
}
test("degree/intern discovery keeps filters and all public questions contain theory and scoring criteria", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "题库与理论", exact: true }).click();
  await expect(page.locator('main a[href^="/practice/"]')).toHaveCount(36);
  await page.getByLabel("题库语言", { exact: true }).selectOption("python");
  await page.getByLabel("训练层级").selectOption("Intern");
  await expect(page.locator('main a[href^="/practice/"]')).toHaveCount(1);
  await page
    .getByRole("heading", {
      name: "为报销记录实现可测试的金额聚合",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "把实现连回原理" }),
  ).toBeVisible();
  await expect(
    page.getByRole("banner").getByText("题库与理论", { exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "回到题库", exact: true }).click();
  await expect(page.getByLabel("题库语言", { exact: true })).toHaveValue(
    "python",
  );
  await expect(page.getByLabel("训练层级")).toHaveValue("Intern");
  for (const question of practiceQuestions) {
    await page.goto(`/practice/${question.id}`);
    await expect(page.locator("main h1")).toHaveText(question.title);
    await expect(
      page.getByRole("group", { name: "本题评分要点" }).getByRole("checkbox"),
    ).toHaveCount(4);
    await expect(
      page.getByRole("link", { name: "阅读官方资料", exact: true }),
    ).toHaveAttribute("href", question.source);
  }
});
test("answers, code and self assessment persist independently, edits require fresh evidence, and backups contain them", async ({
  page,
}) => {
  await page.goto("/practice/python-intern");
  await page
    .getByLabel("进阶题作答", { exact: true })
    .fill("金额使用整数分。验证 bool、负数、重复分类和输入不变。");
  const rubric = page.getByRole("group", { name: "本题评分要点" });
  await rubric.getByRole("checkbox").first().check();
  await expect(page.getByText("自评 3/10", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("进阶题作答", { exact: true })).toHaveValue(
    /金额使用整数分/,
  );
  await expect(rubric.getByRole("checkbox").first()).toBeChecked();
  const editor = await plain(page);
  await editor.fill('print("my implementation")');
  await expect(rubric.getByRole("checkbox").first()).not.toBeChecked();
  await rubric.getByRole("checkbox").first().check();
  await page.goto("/settings");
  const event = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "导出 JSON 备份", exact: true })
    .click();
  const download = await event;
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
  const backup = JSON.parse(Buffer.concat(chunks).toString());
  expect(backup.practice["python-intern"]).toMatchObject({
    code: 'print("my implementation")',
    checked: [0],
  });
  await page.getByLabel("导入学习数据").setInputFiles({
    name: "practice.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        lessons: {},
        projects: {},
        practice: {
          "python-intern": {
            answer: "incoming conflict",
            checked: [],
            updatedAt: 2,
          },
          "sql-theory": {
            answer: "NULL 是未知值。",
            checked: [1],
            updatedAt: 3,
          },
        },
      }),
    ),
  });
  await expect(page.getByText(/2 条进阶训练记录/)).toBeVisible();
  await page.getByRole("button", { name: "确认合并记录", exact: true }).click();
  await page.goto("/practice/python-intern");
  await expect(page.getByLabel("进阶题作答", { exact: true })).toHaveValue(
    /金额使用整数分/,
  );
  await page.goto("/practice/sql-theory");
  await expect(page.getByLabel("进阶题作答", { exact: true })).toHaveValue(
    "NULL 是未知值。",
  );
});
for (const id of [
  "python-debug",
  "python-intern",
  "javascript-debug",
  "javascript-intern",
])
  test(`advanced reference ${id} really runs without marking course completion`, async ({
    page,
  }) => {
    const question = getPractice(id)!;
    await page.goto(`/practice/${id}`);
    const editor = await plain(page);
    await editor.fill(question.solution!);
    await page.getByRole("button", { name: "运行自测", exact: true }).click();
    const output = page.getByRole("log", { name: "进阶自测输出" });
    await expect(output).toContainText(question.expected!, { timeout: 60000 });
    await expect(output).toContainText("成功退出不代表满足全部题目要求");
    await expect(page.getByText("自评 0/10", { exact: true })).toBeVisible();
  });
test("advanced tutor receives theory, current reasoning and edited code directly", async ({
  page,
}) => {
  let payload: Record<string, unknown> | undefined;
  await page.route("**/api/assistant/config", (route) =>
    route.fulfill({
      json: { configured: true, provider: "codex", model: "", providers: [] },
    }),
  );
  await page.route("**/api/assistant/chat", (route) => {
    payload = route.request().postDataJSON();
    return route.fulfill({
      json: {
        answer: "先考虑 bool 为什么也是 int。",
        provider: "codex",
        truncated: false,
      },
    });
  });
  await page.goto("/practice/python-intern");
  await page
    .getByLabel("进阶题作答", { exact: true })
    .fill("我的验证策略需要排除 bool。");
  const editor = await plain(page);
  await editor.fill('print("current bank draft")');
  await page
    .getByRole("button", { name: "问 AI 分析本题与作答", exact: true })
    .click();
  const tutor = page.getByRole("dialog", { name: "课内 AI 助教" });
  await tutor.getByRole("button", { name: "发送问题", exact: true }).click();
  await expect(tutor).toContainText("先考虑 bool");
  const context = payload!.context as Record<string, string>;
  expect(context.lesson).toContain("进阶题库");
  expect(context.explanation).toContain("我的验证策略需要排除 bool");
  expect(context.code).toBe('print("current bank draft")');
});
for (const width of [320, 768, 1440])
  test(`bank and degree/intern workbench fit ${width}px in black and light themes`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/practice");
    for (const theme of ["light", "dark"]) {
      if (theme === "dark")
        await page
          .getByRole("button", { name: "切换深色主题", exact: true })
          .click();
      for (const path of [
        "/practice?language=python",
        "/practice/python-intern",
        "/practice/sql-theory",
      ]) {
        await page.goto(path);
        await expect(page.locator("main h1")).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        await page.screenshot({
          path: `test-results/practice-${width}-${theme}-${path.includes("intern") ? "intern" : path.includes("theory") ? "theory" : "bank"}.png`,
          animations: "disabled",
          fullPage: true,
        });
      }
    }
  });
