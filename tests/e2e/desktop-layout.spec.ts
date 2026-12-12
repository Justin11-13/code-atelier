import { expect, test } from "@playwright/test";

test.use({ viewport: {width: 1920, height: 1100}, reducedMotion: "reduce" });

test("desktop pages share wide margins, rounded cards and the plotting background", async ({page}) => {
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
