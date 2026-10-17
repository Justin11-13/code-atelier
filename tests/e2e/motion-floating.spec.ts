import { expect, test } from "@playwright/test";

test("all navigation labels stay visible during focus transitions", async ({ page }) => {
  await page.goto("/learn/javascript/1");
  const focus = page.getByRole("button", { name: "专注模式", exact: true });
  await focus.click();
  const navigation = page.getByRole("navigation", { name: "主要导航", exact: true });
  await expect(navigation.getByRole("link")).toHaveCount(7);
  for (const link of await navigation.getByRole("link").all()) await expect(link.locator("span")).toBeVisible();
  await focus.click();
  await expect(navigation).toBeInViewport();
});

test("the floating navigation selection travels through intermediate positions", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "主要导航", exact: true });
  await navigation.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const positions = await navigation.evaluate(element => {
    const selection = element.querySelector<HTMLElement>("[data-visible]")!;
    const values = [selection.getBoundingClientRect().x];
    return new Promise<number[]>(resolve => {
      const observer = new MutationObserver(() => {
        observer.disconnect();
        const start = performance.now();
        const frame = () => {
          values.push(selection.getBoundingClientRect().x);
          if (performance.now() - start >= 400) resolve(values);
          else requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      });
      observer.observe(element, { attributes: true, attributeFilter: ["style"] });
      element.querySelector<HTMLAnchorElement>('a[href="/courses"]')!.click();
    });
  });
  expect(new Set(positions.map(value => Math.round(value))).size).toBeGreaterThan(2);
  await expect(page).toHaveURL("/courses");
  await expect(navigation.getByRole("link", { name: "探索课程", exact: true })).toHaveAttribute("aria-current", "page");
});

test("keyboard window movement and reset settle smoothly, and grabbing interrupts motion at its visible position", async ({ page }) => {
  await page.route("**/api/assistant/**", route => route.fulfill({ json: {
    configured: true, provider: "codex", model: "", providers: [{ id: "codex", installed: true }],
  } }));
  await page.goto("/learn/javascript/1");
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  const panel = page.getByRole("dialog", { name: "课内 AI 助教" });
  const header = panel.getByRole("group", { name: "拖动助教窗口，方向键移动" });
  const original = (await panel.boundingBox())!;
  await header.focus();
  await page.keyboard.press("Shift+ArrowLeft");
  await expect.poll(async () => (await panel.boundingBox())!.x).toBeCloseTo(original.x - 50, 0);
  const reset = panel.getByRole("button", { name: "重置助教窗口位置", exact: true });
  const positions = await panel.evaluate(element => {
    const values: number[] = [], start = performance.now();
    element.querySelector<HTMLButtonElement>('[aria-label="重置助教窗口位置"]')!.click();
    return new Promise<number[]>(resolve => {
      const frame = () => {
        values.push(element.getBoundingClientRect().x);
        if (performance.now() - start >= 400) resolve(values);
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  });
  expect(new Set(positions.map(value => Math.round(value))).size).toBeGreaterThan(2);
  await expect.poll(async () => (await panel.boundingBox())!.x).toBeCloseTo(original.x, 0);
  await header.focus();
  await page.keyboard.press("Shift+ArrowLeft");
  await header.evaluate(element => {
    element.addEventListener("pointerdown", () => {
      Object.assign(window, { beforeGrab: element.parentElement!.getBoundingClientRect().x });
    }, { capture: true, once: true });
  });
  const during = (await panel.boundingBox())!;
  await page.mouse.move(during.x + 100, during.y + 25);
  await page.mouse.down();
  const beforeGrab = await page.evaluate(() => (window as Window & { beforeGrab?: number }).beforeGrab!);
  expect(Math.abs((await panel.boundingBox())!.x - beforeGrab)).toBeLessThan(1);
  await page.mouse.move(during.x + 50, during.y + 45);
  await page.mouse.up();
  await expect(reset).toBeInViewport();
});
