import { expect, test } from "@playwright/test";
import { getPractice } from "../../src/content/practice";
test("advanced scene debugging reference renders, resizes, stops and reruns in the real worker", async ({
  page,
}) => {
  await page.goto("/learn/three/9");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill(getPractice("three-debug")!.solution!);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText(
    "one mesh; 0.6 radians per second",
  );
  const canvas = page.getByLabel("Three.js 场景");
  await expect(canvas).toBeVisible();
  const before = await canvas.screenshot();
  await expect
    .poll(async () => Buffer.compare(before, await canvas.screenshot()))
    .not.toBe(0);
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect
    .poll(() =>
      canvas.evaluate((element) => (element as HTMLCanvasElement).width),
    )
    .toBe(
      await canvas.evaluate((element) =>
        Math.round(element.getBoundingClientRect().width),
      ),
    );
  await page.getByRole("button", { name: "停止", exact: true }).click();
  await expect(canvas).toHaveCount(0);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(canvas).toHaveCount(1);
});
test("intern viewer reference animates, resizes, respects reduced motion and cleans up idempotently", async ({
  page,
}) => {
  await page.goto("/");
  const source = getPractice("three-intern")!.solution!;
  await page.evaluate(async (code) => {
    const threeURL = "/node_modules/three/build/three.module.js";
    const THREE = await import(threeURL);
    const canvas = document.createElement("canvas");
    canvas.id = "intern-viewer-test";
    canvas.style.cssText =
      "width:360px;height:220px;position:fixed;top:80px;left:260px;z-index:200;background:#141414";
    document.body.append(canvas);
    const create = new Function(
      "THREE",
      code
        .replace(/^import[^\n]+\n/, "")
        .replace("export function createViewer", "function createViewer") +
        "; return createViewer;",
    )(THREE);
    (
      window as unknown as { internViewer: { dispose: () => void } }
    ).internViewer = create(canvas);
  }, source);
  const canvas = page.locator("#intern-viewer-test");
  const first = await canvas.screenshot();
  await expect
    .poll(async () => Buffer.compare(first, await canvas.screenshot()))
    .not.toBe(0);
  await canvas.evaluate((element) => {
    element.style.width = "420px";
  });
  await expect
    .poll(() =>
      canvas.evaluate((element) => (element as HTMLCanvasElement).width),
    )
    .toBe(420);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const staticFrame = await canvas.screenshot();
  // Two scheduled frames keep the test tied to actual renderer progress rather than an arbitrary delay.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  expect(Buffer.compare(staticFrame, await canvas.screenshot())).toBe(0);
  await page.evaluate(() => {
    const viewer = (
      window as unknown as { internViewer: { dispose: () => void } }
    ).internViewer;
    viewer.dispose();
    viewer.dispose();
  });
  await canvas.evaluate((element) => {
    element.style.width = "300px";
  });
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  expect(
    await canvas.evaluate((element) => (element as HTMLCanvasElement).width),
  ).toBe(420);
});
