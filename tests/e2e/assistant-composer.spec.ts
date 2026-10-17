import { expect, test, type Page } from "@playwright/test";

const connection = {
  configured: true,
  provider: "codex",
  model: "",
  providers: [{ id: "codex", installed: true, version: "test" }],
};

async function openAssistant(page: Page) {
  await page.route("**/api/assistant/config", (route) => route.fulfill({ json: connection }));
  await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  await expect(dialog).toBeVisible();
  return dialog;
}

for (const theme of ["light", "dark"]) {
  for (const viewport of [
    { width: 320, height: 640, docked: false },
    { width: 390, height: 480, docked: false },
    { width: 768, height: 1024, docked: false },
    { width: 1440, height: 900, docked: false },
    { width: 1440, height: 900, docked: true },
  ]) {
    const label = `${theme}-${viewport.width}${viewport.docked ? "-docked" : ""}`;
    test(`composer has one focus frame and accessible controls at ${label}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize(viewport);
      await page.addInitScript((preference) => {
        localStorage.setItem("atelier-theme", preference);
      }, theme);
      const dialog = await openAssistant(page);
      if (viewport.docked) await dialog.getByRole("button", { name: "并排学习", exact: true }).click();
      const composer = dialog.getByRole("group", { name: "问题输入区", exact: true });
      const prompt = composer.getByRole("textbox", { name: "向 AI 助教提问" });
      const send = composer.getByRole("button", { name: "发送问题", exact: true });
      await expect(send).toBeDisabled();
      await prompt.fill("   ");
      await expect(send).toBeDisabled();
      await prompt.fill("为什么这段代码会报错？");
      await prompt.focus();
      await expect(send).toBeEnabled();
      await expect(prompt).toHaveCSS("outline-style", "none");
      await expect(prompt).toHaveCSS("box-shadow", "none");
      await expect(prompt).toHaveCSS("border-top-width", "0px");
      expect(await composer.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe("none");

      const controls = [
        composer.locator("summary").first(),
        composer.getByRole("checkbox", { name: "发送时自动截图", exact: true }).locator(".."),
        composer.getByRole("button", { name: "截图预览", exact: true }),
        send,
      ];
      const bounds = (await composer.boundingBox())!;
      for (const control of controls) {
        await expect(control).toBeInViewport();
        const box = (await control.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(bounds.x);
        expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width);
        expect(box.y + box.height).toBeLessThanOrEqual(bounds.y + bounds.height);
        if (viewport.width <= 600) expect(box.height).toBeGreaterThanOrEqual(44);
      }
      for (let index = 0; index < controls.length; index++) {
        for (const other of controls.slice(index + 1)) {
          const first = (await controls[index].boundingBox())!;
          const second = (await other.boundingBox())!;
          expect(first.x + first.width <= second.x || second.x + second.width <= first.x || first.y + first.height <= second.y || second.y + second.height <= first.y).toBe(true);
        }
      }
      expect(await composer.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await composer.screenshot({ path: `test-results/assistant-composer-${label}.png`, animations: "disabled" });

      await composer.getByText("随问题附带的上下文", { exact: true }).click();
      await expect(composer.getByRole("checkbox", { name: "当前代码与标准输入", exact: true })).toBeVisible();
      await expect(send).toBeInViewport();
      await expect(composer.getByRole("button", { name: "截图预览", exact: true })).toBeInViewport();
      expect(await composer.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    });
  }
}

test("line breaks and Chinese composition never send a question before Enter confirms it", async ({ page }) => {
  const requests: Record<string, unknown>[] = [];
  await page.route("**/api/assistant/chat", (route) => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({ json: { answer: "已收到多行问题。", provider: "codex" } });
  });
  const dialog = await openAssistant(page);
  const prompt = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
  await prompt.fill("解释代码");
  await prompt.press("Shift+Enter");
  await prompt.pressSequentially("print(1)");
  await expect(prompt).toHaveValue("解释代码\nprint(1)");
  await prompt.dispatchEvent("keydown", { key: "Enter", code: "Enter", isComposing: true });
  await prompt.dispatchEvent("keydown", { key: "Enter", code: "Enter", keyCode: 229 });
  expect(requests).toHaveLength(0);
  await expect(prompt).toHaveValue("解释代码\nprint(1)");
  await prompt.press("Enter");
  await expect(dialog.getByText("已收到多行问题。", { exact: true })).toBeVisible();
  expect(requests).toHaveLength(1);
  expect(requests[0].messages).toEqual([{ role: "user", content: "解释代码\nprint(1)" }]);
  await expect(prompt).toHaveValue("");
  await expect(prompt).toBeFocused();
});

test("stopping an answer preserves the next draft and returns focus to the prompt", async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/api/assistant/chat", async (route) => {
    await held;
    await route.fulfill({ json: { answer: "回答", provider: "codex" } }).catch(() => {});
  });
  try {
    const dialog = await openAssistant(page);
    const prompt = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
    await prompt.fill("第一问");
    await dialog.getByRole("button", { name: "发送问题", exact: true }).click();
    await expect(prompt).toBeFocused();
    await expect(prompt).toHaveAttribute("placeholder", "可以先写下一个问题…");
    await prompt.fill("下一问题的草稿");
    await dialog.getByRole("button", { name: "停止 AI 回答", exact: true }).click();
    await expect(prompt).toHaveValue("下一问题的草稿");
    await expect(prompt).toBeFocused();
    await expect(dialog.getByRole("button", { name: "发送问题", exact: true })).toBeEnabled();
  } finally {
    release();
  }
});

test("long drafts show their limit, scroll inside the input and adapt to a shorter viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  const dialog = await openAssistant(page);
  const prompt = dialog.getByRole("textbox", { name: "向 AI 助教提问" });
  await prompt.fill("代码说明\n".repeat(1560));
  await expect(dialog.getByRole("status").filter({ hasText: "7,800 / 8,000 字" })).toBeVisible();
  await expect(prompt).toHaveCSS("overflow-y", "auto");
  await page.setViewportSize({ width: 390, height: 480 });
  await expect.poll(async () => (await prompt.boundingBox())!.height).toBeLessThanOrEqual(117);
  await expect(dialog.getByRole("button", { name: "发送问题", exact: true })).toBeInViewport();
  await prompt.fill("");
  await expect(dialog.getByText(/\/ 8,000 字/)).toHaveCount(0);
  await expect.poll(async () => (await prompt.boundingBox())!.height).toBeLessThanOrEqual(38);
});
