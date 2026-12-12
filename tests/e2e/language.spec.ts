import { test, expect } from "@playwright/test";

test("language modes preserve practice answers, filters and keyboard navigation", async ({ page }) => {
  await page.goto("/practice?kind=debug");
  const mode = page.getByRole("combobox", { name: "语言 / Language" });
  await mode.selectOption("en");
  await expect(page.getByRole("heading", { name: "Fix a default list shared across requests" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Question type" })).toHaveValue("debug");
  await page.locator('a[href^="/practice/python-debug"]').first().click();
  const answer = page.locator("#practice-answer");
  await answer.fill("保留 my own notes");
  await mode.selectOption("dual");
  await expect(page.locator("h1")).toContainText("修复跨请求共享的默认列表");
  await expect(page.locator("h1")).toContainText("Fix a default list shared across requests");
  await expect(answer).toHaveValue("保留 my own notes");
  await expect(page.getByText("已保存到本机", { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect(mode).toHaveValue("dual");
  await expect(answer).toHaveValue("保留 my own notes");
  await mode.selectOption("en");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("link", { name: "Practice" }).focus();
  await page.keyboard.press("End");
  await expect(nav.getByRole("link", { name: "Settings" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(nav.getByRole("link", { name: "Overview" })).toBeFocused();
});

test("English and parallel reading cover course text, hints, quizzes and explanations", async ({ page }) => {
  await page.goto("/learn/python/1");
  const mode = page.getByRole("combobox", { name: "语言 / Language" });
  await mode.selectOption("en");
  await expect(page.locator("h1")).toHaveText("Your first line of code and standard output");
  await expect(page.locator("#python-01-q3 h3")).toContainText('How are the results of print("A")');
  await page.locator("#python-01-q3 button").first().click();
  await expect(page.locator("#python-01-q3 p")).toContainText("newline");
  await page.getByRole("button", { name: /Show hint/ }).click();
  await expect(page.getByText(/Identify the inputs and outputs/)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Lesson notes" })).toHaveAttribute("data-assistant-private");
  await mode.selectOption("dual");
  await expect(page.locator("#python-01-q3 h3")).toContainText("输出如何排列");
  await expect(page.locator("#python-01-q3 h3")).toContainText("How are the results");
  await mode.selectOption("zh");
  await expect(page.locator("h1")).toHaveText("第一行代码与标准输出");
  await expect(page.locator("#python-01-q3 button").first()).toHaveAttribute("aria-pressed", "true");
});
