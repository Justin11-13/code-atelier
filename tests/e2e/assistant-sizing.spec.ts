import { expect, test } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.route("**/api/assistant/**", route => route.fulfill({ json: route.request().url().endsWith("config")
    ? { configured: true, provider: "codex", model: "", providers: [{ id: "codex", installed: true }, { id: "claude", installed: true }] }
    : { answer: "先检查类型对象与字符串的区别。", provider: "codex" } }));
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
});

test("floating tutor resizes from both corners, keeps its draft and remembers dimensions", async ({ page }) => {
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  const prompt = page.getByRole("textbox", { name: "向 AI 助教提问" });
  await prompt.fill("保留正在输入的问题");
  const before = (await dialog.boundingBox())!;
  const left = page.getByRole("button", { name: "从左下角调整助教窗口大小" });
  const handle = (await left.boundingBox())!;
  await page.mouse.move(handle.x + 12, handle.y + 12); await page.mouse.down();
  await page.mouse.move(handle.x - 130, handle.y + 40, { steps: 12 }); await page.mouse.up();
  await expect.poll(async () => (await dialog.boundingBox())!.width).toBeGreaterThan(before.width + 100);
  await expect(prompt).toHaveValue("保留正在输入的问题");
  const enlarged = (await dialog.boundingBox())!;
  const right = page.getByRole("button", { name: "从右下角调整助教窗口大小" });
  await right.focus(); await page.keyboard.press("ArrowLeft");
  await expect.poll(async () => (await dialog.boundingBox())!.width).toBeCloseTo(enlarged.width - 20, 0);
  const resized = (await dialog.boundingBox())!;
  await page.reload(); await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  await expect.poll(async () => (await dialog.boundingBox())!.width).toBeCloseTo(resized.width, 0);
  await expect.poll(async () => (await dialog.boundingBox())!.height).toBeCloseTo(resized.height, 0);
  await page.setViewportSize({ width: 800, height: 600 });
  await expect.poll(async () => { const b = (await dialog.boundingBox())!; return b.x >= 8 && b.y >= 8 && b.x + b.width <= 792 && b.y + b.height <= 592; }).toBe(true);
});

test("prompt starts as one line, grows with typing and wrapping, and shrinks when cleared", async ({ page }) => {
  const prompt = page.getByRole("textbox", { name: "向 AI 助教提问" });
  await expect(prompt).toHaveAttribute("rows", "1");
  expect((await prompt.boundingBox())!.height).toBeLessThanOrEqual(36);
  expect(await prompt.evaluate(element => element.closest("footer")!.getBoundingClientRect().height)).toBeLessThanOrEqual(120);
  await prompt.fill("一行问题");
  expect((await prompt.boundingBox())!.height).toBeLessThanOrEqual(36);
  await prompt.fill(Array(12).fill("需要解释的代码与边界").join("\n"));
  await expect.poll(async () => (await prompt.boundingBox())!.height).toBeGreaterThan(80);
  expect((await prompt.boundingBox())!.height).toBeLessThanOrEqual(144);
  await prompt.fill("");
  await expect.poll(async () => (await prompt.boundingBox())!.height).toBeLessThanOrEqual(36);
  await prompt.fill("为什么这里应该使用类型对象？");
  await prompt.press("Enter");
  await expect(page.getByText("先检查类型对象与字符串的区别。", { exact: true })).toBeVisible();
  await expect(prompt).toHaveValue("");
});

test("phone retains a compact input with touch-sized send and hides desktop resize handles", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 480 });
  const prompt = page.getByRole("textbox", { name: "向 AI 助教提问" });
  await expect(page.getByRole("button", { name: "从右下角调整助教窗口大小" })).not.toBeVisible();
  expect((await prompt.boundingBox())!.height).toBeLessThanOrEqual(38);
  await prompt.fill("手机问题");
  const send = page.getByRole("button", { name: "发送问题", exact: true });
  await expect(send).toBeInViewport();
  await page.getByRole("dialog", { name: "课内 AI 助教" }).evaluate(async element => {
    await Promise.all(element.getAnimations().map(animation => animation.finished));
  });
  expect((await send.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const height of [900, 768, 600]) {
  test(`compact workbench exposes real output without scrolling the whole code pane at ${height}px`, async ({ page }) => {
    await page.getByRole("button", { name: "关闭助教", exact: true }).click();
    await page.setViewportSize({ width: 1440, height });
    await page.getByRole("button", { name: "运行代码", exact: true }).click();
    const output = page.getByTestId("run-output");
    await expect(output).toContainText("Hello, Python!", { timeout: 60000 });
    await expect(output.locator("pre").first()).toBeInViewport();
    expect(await page.locator("#lesson-code > :first-child").evaluate(element => element.scrollTop)).toBe(0);
  });
}
