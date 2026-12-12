import { expect, test } from "@playwright/test";

test.use({
  storageState: { cookies: [], origins: [] },
  colorScheme: "light",
});

for (const preference of [undefined, "light", "dark", "sepia"] as const) {
  test(`dark mode ignores a saved ${preference ?? "empty"} preference before and after React loads`, async ({ page }) => {
    if (preference) await page.addInitScript(value => localStorage.setItem("atelier-theme", value), preference);
    await page.route("**/src/main.tsx*", route => route.fulfill({ contentType: "application/javascript", body: "" }));
    await page.goto("/");
    await expect(page.locator("#root")).toBeEmpty();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).toHaveCSS("background-color", "rgb(0, 0, 0)");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#000000");
    await page.unroute("**/src/main.tsx*");
    await page.reload();
    await expect(page.getByRole("heading", { name: "我的学习" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("button", {name: /切换.*主题/})).toHaveCount(0);
    for (const selector of ["[data-floating-header]", "[data-floating-dock] nav"]) {
      await expect(page.locator(selector)).toHaveCSS("backdrop-filter", "none");
      await expect(page.locator(selector)).toHaveCSS("background-color", "rgb(26, 32, 39)");
    }
  });
}

test("unavailable preference storage keeps the app usable in dark mode", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() { throw new DOMException("Preference storage is blocked", "SecurityError"); },
    });
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "我的学习" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.getByRole("button", { name: /切换.*主题/ })).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(errors).toEqual([]);
});
