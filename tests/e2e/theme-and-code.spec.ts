import { expect, test } from "@playwright/test";
import { tracks } from "../../src/content/catalog";
import { allCourses } from "../../scripts/courses";
test("black theme uses neutral surfaces throughout the workbench and tutor", async ({
  page,
}) => {
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "切换深色主题", exact: true }).click();
  await expect(page.locator("html")).toHaveCSS(
    "background-color",
    "rgb(0, 0, 0)",
  );
  await expect(page.locator("#lesson-reading")).toHaveCSS(
    "background-color",
    "rgb(21, 21, 21)",
  );
  await expect(page.locator(".monaco-editor").first()).toHaveCSS(
    "background-color",
    "rgb(20, 20, 20)",
  );
  await expect(
    page
      .locator(".monaco-editor .view-lines span")
      .filter({ hasText: /^print$/ }),
  ).toHaveCSS("color", "rgb(97, 199, 232)");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  await expect(page.getByRole("dialog", { name: "课内 AI 助教" })).toHaveCSS(
    "background-color",
    "rgb(21, 21, 21)",
  );
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .getByRole("navigation", { name: "本课阅读导航" })
    .getByRole("link", { name: "讲解", exact: true })
    .click();
  await page.screenshot({
    path: "test-results/atelier-python-black.png",
    animations: "disabled",
  });
});
test("the reference-style code palette is distinct and copy keeps exact original source", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/learn/javascript/13");
  await page.getByRole("button", { name: "切换深色主题", exact: true }).click();
  const code = page
    .locator('#lesson-reading code[data-highlighted="true"]')
    .first();
  await expect(code).toBeVisible();
  const colors = await code
    .locator('[class^="hljs-"]')
    .evaluateAll((elements) => [
      ...new Set(elements.map((el) => getComputedStyle(el).color)),
    ]);
  expect(colors.length).toBeGreaterThanOrEqual(4);
  await expect(code.locator(".hljs-keyword").first()).toHaveCSS(
    "color",
    "rgb(238, 132, 192)",
  );
  await expect(code.locator(".hljs-string").first()).toHaveCSS(
    "color",
    "rgb(242, 155, 133)",
  );
  await page.getByRole("button", { name: "复制示例代码", exact: true }).click();
  const course = (await allCourses()).find(
    (item) => item.lessons[0].trackId === "javascript",
  )!;
  expect(
    (await page.evaluate(() => navigator.clipboard.readText())).replace(
      /\r\n/g,
      "\n",
    ),
  ).toBe(course.lessons[12].code);
  await page
    .getByRole("navigation", { name: "本课阅读导航" })
    .getByRole("link", { name: "讲解", exact: true })
    .click();
  await page.screenshot({
    path: "test-results/atelier-javascript-color.png",
    animations: "disabled",
  });
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("clicked");
  await expect(
    page.frameLocator('iframe[title="DOM 运行预览"]').locator("body"),
  ).toHaveCSS("background-color", "rgb(20, 20, 20)");
});
test("course source is preserved across all twelve language grammars", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const courses = await allCourses();
  for (const track of tracks) {
    await page.goto(`/learn/${track.id}/1`);
    const code = page
      .locator('#lesson-reading code[data-highlighted="true"]')
      .first();
    await expect(code).toHaveText(
      courses.find((item) => item.lessons[0].trackId === track.id)!.lessons[0]
        .code,
    );
    expect(await code.locator('[class^="hljs-"]').count()).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});
test("AI fenced code is highlighted while HTML and event handlers remain inert text", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const source =
    'const button = document.querySelector("#like");\nbutton.addEventListener("click", (event) => {\n  console.log("点击了", event.target.textContent);\n});\nconst raw = "<img src=x onerror=alert(1)>";';
  await page.route("**/api/assistant/config", (route) =>
    route.fulfill({
      json: { configured: true, provider: "codex", model: "", providers: [] },
    }),
  );
  await page.route("**/api/assistant/chat", (route) =>
    route.fulfill({
      json: {
        answer: "```javascript\n" + source + "\n```",
        provider: "codex",
        truncated: false,
      },
    }),
  );
  const dialogs: string[] = [];
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  const tutor = page.getByRole("dialog", { name: "课内 AI 助教" });
  await tutor
    .getByRole("textbox", { name: "向 AI 助教提问" })
    .fill("解释这段代码");
  await tutor.getByRole("button", { name: "发送问题", exact: true }).click();
  const code = tutor.locator('code[data-highlighted="true"]');
  await expect(code).toHaveText(source);
  await expect(code.locator("img, script, iframe")).toHaveCount(0);
  await tutor
    .getByRole("button", { name: "复制助教代码", exact: true })
    .click();
  expect(
    (await page.evaluate(() => navigator.clipboard.readText())).replace(
      /\r\n/g,
      "\n",
    ),
  ).toBe(source);
  expect(dialogs).toEqual([]);
});
