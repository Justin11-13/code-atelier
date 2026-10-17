import { expect, test } from "@playwright/test";

test.use({
  storageState: { cookies: [], origins: [] },
  colorScheme: "light",
});

test("a new visitor starts in black dark mode even with a light system preference", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "今天，学点新东西。" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#000000");
  await expect(page.getByRole("button", { name: "切换浅色主题", exact: true })).toBeVisible();
});

test("an explicit light or dark choice survives a full refresh", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "切换浅色主题", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.getByRole("button", { name: "切换深色主题", exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#f7f9fc");
  await page.getByRole("button", { name: "切换深色主题", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "切换浅色主题", exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

for (const preference of [undefined, "light", "dark"] as const) {
  test(`the HTML shell paints ${preference ?? "default dark"} before React loads`, async ({ page }) => {
    if (preference) await page.addInitScript((value) => localStorage.setItem("atelier-theme", value), preference);
    // Leave React unloaded to inspect the actual first-paint shell.
    await page.route("**/src/main.tsx*", (route) => route.fulfill({ contentType: "application/javascript", body: "" }));
    await page.goto("/");
    const expected = preference ?? "dark";
    await expect(page.locator("#root")).toBeEmpty();
    await expect(page.locator("html")).toHaveAttribute("data-theme", expected);
    await expect(page.locator("html")).toHaveCSS("background-color", expected === "dark" ? "rgb(0, 0, 0)" : "rgb(245, 248, 252)");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", expected === "dark" ? "#000000" : "#f7f9fc");
  });
}

test("an invalid saved theme falls back to dark", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("atelier-theme", "sepia"));
  await page.goto("/");
  await expect(page.getByRole("button", { name: "切换浅色主题", exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => localStorage.getItem("atelier-theme"))).toBe("dark");
});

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
  await expect(page.getByRole("heading", { name: "今天，学点新东西。" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "切换浅色主题", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.getByRole("button", { name: "切换浅色主题", exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(errors).toEqual([]);
});
