import { expect, test, type Page } from "@playwright/test";
import { graphicsExamples } from "../../src/content/graphics";
async function editor(page: Page) {
  await expect(page.locator(".editorMode")).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  return page.getByRole("textbox", { name: "图形代码编辑器", exact: true });
}
test("Three.js live edits swap only successful scenes, retain the previous canvas on errors, stop and restart", async ({
  page,
}) => {
  await page.goto("/lab/graphics");
  const input = await editor(page);
  const preview = page.getByRole("region", {
    name: "实时图形预览",
    exact: true,
  });
  const toggle = page.getByRole("switch", { name: "实时预览", exact: true });
  await toggle.check();
  await expect(preview).toHaveAttribute("data-phase", "running");
  await expect(page.getByRole("log", { name: "图形运行输出" })).toContainText(
    "Three.js ready",
  );
  const canvas = page.getByLabel("Three.js 场景", { exact: true });
  const original = await canvas.elementHandle();
  await input.fill('throw new Error("scene edit failed");');
  await expect(preview.getByRole("alert")).toContainText("scene edit failed");
  expect(await original?.evaluate((element) => element.isConnected)).toBe(true);
  await expect(canvas).toHaveCount(1);
  await input.fill(
    graphicsExamples.three
      .replace("#85c1ff", "#ee84c0")
      .replace("Three.js ready", "Pink scene ready"),
  );
  await expect(preview).toHaveAttribute("data-phase", "running");
  await expect(page.getByRole("log", { name: "图形运行输出" })).toContainText(
    "Pink scene ready",
  );
  expect(await original?.evaluate((element) => element.isConnected)).toBe(
    false,
  );
  await expect(canvas).toHaveCount(1);
  await page
    .getByRole("button", { name: "停止场景与实时预览", exact: true })
    .click();
  await expect(toggle).not.toBeChecked();
  await expect(canvas).toHaveCount(0);
  await input.fill(graphicsExamples.three);
  await expect(preview).toHaveAttribute("data-phase", "stopped");
  await page.getByRole("button", { name: "运行场景", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "running");
  await page.screenshot({
    path: "test-results/graphics-three-dark.png",
    animations: "disabled",
  });
});
test("native WebGL compiles GLSL, resizes its drawing buffer, reports errors, and saves separate engine drafts", async ({
  page,
}) => {
  await page.goto("/lab/graphics?engine=webgl");
  const input = await editor(page);
  await page.getByRole("switch", { name: "实时预览", exact: true }).check();
  const preview = page.getByRole("region", {
    name: "实时图形预览",
    exact: true,
  });
  await expect(preview).toHaveAttribute("data-phase", "running");
  await expect(page.getByRole("log", { name: "图形运行输出" })).toContainText(
    "WebGL 2 ready",
  );
  await page.screenshot({
    path: "test-results/graphics-webgl-light.png",
    animations: "disabled",
  });
  const canvas = page.getByLabel("WebGL 2 场景", { exact: true });
  const width = await canvas.evaluate(
    (element: HTMLCanvasElement) => element.width,
  );
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect
    .poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.width))
    .not.toBe(width);
  await input.fill(
    graphicsExamples.webgl.replace(
      "vec4(mix(ice, pink, mixAmount), 1.0)",
      "invalid GLSL expression",
    ),
  );
  await expect(preview.getByRole("alert")).toContainText("ERROR");
  await expect(canvas).toHaveCount(1);
  await page.getByRole("button", { name: "Three.js 场景与材质" }).click();
  await expect(await editor(page)).toHaveValue(graphicsExamples.three);
  await page.getByRole("button", { name: "WebGL 2 GLSL 与管线" }).click();
  await expect(await editor(page)).toHaveValue(/invalid GLSL expression/);
  await page.reload();
  await expect(await editor(page)).toHaveValue(/invalid GLSL expression/);
});
test("Three.js lessons expose the same live preview and cancelling a pending edit prevents late scene replacement", async ({
  page,
}) => {
  await page.goto("/learn/three/9");
  await page.getByRole("switch", { name: "实时预览", exact: true }).check();
  const preview = page.getByRole("region", {
    name: "实时图形预览",
    exact: true,
  });
  await expect(preview).toHaveAttribute("data-phase", "running");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill("while(true) {}");
  await expect(preview).toHaveAttribute("data-phase", "initializing");
  await page.getByRole("button", { name: "停止", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "stopped");
  await expect(
    page.getByRole("switch", { name: "实时预览", exact: true }),
  ).not.toBeChecked();
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill(graphicsExamples.three);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "running");
});
for (const width of [320, 768, 1440])
  test(`graphics lab fits ${width}px in both themes`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/lab/graphics");
    await expect(page.locator(".editorMode")).toBeVisible();
    for (const theme of ["light", "dark"]) {
      if (theme === "dark")
        await page
          .getByRole("button", { name: "切换深色主题", exact: true })
          .click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await expect(
        page.getByRole("switch", { name: "实时预览", exact: true }),
      ).toBeVisible();
    }
  });
