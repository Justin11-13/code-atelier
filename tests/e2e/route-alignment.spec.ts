import { expect, test } from "@playwright/test";

for (const width of [1440, 768, 390]) {
  test(`route projects follow the lessons and stay aligned at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width,
      height: width === 1440 ? 900 : width === 768 ? 1024 : 844,
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/tracks/python");
    const projects = page.locator('#path-projects a[href^="/projects/"]');
    await expect(projects).toHaveCount(2);
    await expect(
      page.locator('#path-foundation a[href^="/learn/"]'),
    ).toHaveCount(12);
    await expect(
      page.locator('#path-advanced a[href^="/learn/"]'),
    ).toHaveCount(12);

    const geometry = await page.evaluate(() => {
      const rect = (element: Element) => {
        const bounds = element.getBoundingClientRect();
        return {
          top: bounds.top,
          bottom: bounds.bottom,
          height: bounds.height,
        };
      };
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        lessons: rect(document.querySelector("#path-advanced")!),
        projects: rect(document.querySelector("#path-projects")!),
        cards: [
          ...document.querySelectorAll(
            '#path-projects a[href^="/projects/"]',
          ),
        ].map((card) => ({
          bounds: rect(card),
          footer: rect(card.querySelector('[class*="projectFoot"]')!),
          progress: rect(card.querySelector('[class*="projectProgress"]')!),
        })),
      };
    });
    expect(geometry.overflow).toBeLessThanOrEqual(1);
    expect(geometry.projects.top - geometry.lessons.bottom).toBeGreaterThanOrEqual(
      24,
    );
    const [first, second] = geometry.cards;
    expect(Math.abs(first.bounds.height - second.bounds.height)).toBeLessThanOrEqual(
      1,
    );
    if (width > 560) {
      expect(Math.abs(first.bounds.top - second.bounds.top)).toBeLessThanOrEqual(1);
      expect(Math.abs(first.bounds.bottom - second.bounds.bottom)).toBeLessThanOrEqual(
        1,
      );
      expect(Math.abs(first.footer.bottom - second.footer.bottom)).toBeLessThanOrEqual(
        1,
      );
      expect(Math.abs(first.progress.top - second.progress.top)).toBeLessThanOrEqual(
        1,
      );
    } else {
      expect(second.bounds.top).toBeGreaterThan(first.bounds.bottom);
    }

    const jump = page
      .getByRole("navigation", { name: "学习阶段" })
      .getByRole("link", { name: /项目实战/ });
    await jump.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#path-projects")).toBeFocused();
    await expect(
      page.getByRole("heading", { name: "让知识，变成作品。", exact: true }),
    ).toBeInViewport();
    await projects.first().focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects\/python\/python-guided$/);
    await expect(
      page.getByRole("heading", { name: /^命令行记账本/ }),
    ).toBeVisible();
  });
}
