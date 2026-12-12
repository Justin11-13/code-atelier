import { expect, test } from "@playwright/test";

test.use({ viewport: {width: 1920, height: 1100}, reducedMotion: "reduce" });

test("desktop pages share wide margins, rounded cards and the pixel workshop background", async ({page}) => {
  for (const path of ["/", "/courses", "/tracks/python", "/projects/python/python-guided",
    "/practice", "/practice/python-intern", "/lab/graphics", "/compare", "/library", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("main h1").first()).toBeVisible();
    const bounds = (await page.locator("main").boundingBox())!;
    expect(bounds.width, path).toBeGreaterThanOrEqual(1680);
    expect(bounds.x, path).toBeCloseTo((1920 - bounds.width) / 2);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), {message:path}).toBe(1920);
    await expect.poll(() => page.locator("main").evaluate(root =>
      [...root.querySelectorAll("a, div, section, article")].some(item => {
        const rect = item.getBoundingClientRect();
        return rect.width > 300 && rect.height > 120 && parseFloat(getComputedStyle(item).borderTopLeftRadius) >= 20;
      })), {message:path}).toBe(true);
    if (path === "/courses" || path === "/practice") {
      const row = await page.locator("main [data-motion-list] > a").evaluateAll(items =>
        items.filter(item => item.getBoundingClientRect().top === items[0].getBoundingClientRect().top).length);
      expect(row, path).toBe(4);
    }
    if (path === "/") {
      const background = await page.locator("[data-workspace-main]").evaluate(item =>
        getComputedStyle(item.parentElement!, "::before").backgroundImage);
      expect(background).toContain("plotter.svg");
      await expect.poll(() => page.locator('img[src="/atelier-terminal.svg"]').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    }
  }
});

test("the pixel desk loads without crowding the English date or navigation", async ({page}) => {
  await page.setViewportSize({width: 1050, height: 800});
  await page.addInitScript(() => localStorage.setItem("atelier-language", "en"));
  const response = page.waitForResponse(r => r.url().endsWith("/atelier-desk.svg"));
  await page.goto("/");
  expect((await response).ok()).toBe(true);
  const heading = page.locator("main header").first();
  await expect(heading.locator("h1")).toHaveText("My learning");
  const space = await heading.evaluate(el => {
    const date = el.querySelector("span")!.getBoundingClientRect();
    const link = el.querySelector("a")!.getBoundingClientRect();
    return link.left - date.right - parseFloat(getComputedStyle(el, "::after").width);
  });
  expect(space).toBeGreaterThanOrEqual(40);
  await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 1050);
});
