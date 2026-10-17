import { expect, test, type Page } from "@playwright/test";

type Frame = {
  backdrop: boolean;
  modal: string | null;
  header: string;
  resizeHandles: number;
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
};
type ExitTrace = { before: Frame; frames: Frame[] };
type ObservedWindow = Window & { assistantExit?: Promise<ExitTrace> };

async function observeExit(page: Page) {
  await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('[role="dialog"][aria-labelledby="assistant-title"]')!;
    const layer = panel.parentElement!;
    const snapshot = (): Frame => {
      const bounds = panel.getBoundingClientRect();
      return {
        backdrop: !!layer.querySelector('[aria-label="关闭 AI 助教"]'),
        modal: panel.getAttribute("aria-modal"),
        header: panel.querySelector("header")!.textContent!,
        resizeHandles: panel.querySelectorAll("[data-corner]").length,
        x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height,
        opacity: Number(getComputedStyle(panel).opacity),
      };
    };
    const before = snapshot();
    (window as ObservedWindow).assistantExit = new Promise<ExitTrace>((resolve) => {
      const frames: Frame[] = [];
      let frame = 0;
      const sample = () => {
        if (!layer.isConnected) {
          observer.disconnect();
          cancelAnimationFrame(frame);
          resolve({ before, frames });
        } else if (layer.dataset.closing === "true") frames.push(snapshot());
      };
      const observer = new MutationObserver(sample);
      observer.observe(document.body, { childList: true, subtree: true, attributes: true });
      const tick = () => {
        sample();
        if (layer.isConnected) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
  });
}

const modes = [
  { name: "floating desktop", width: 1440, height: 900, docked: false },
  { name: "floating tablet", width: 800, height: 700, docked: false },
  { name: "docked desktop", width: 1440, height: 900, docked: true },
  { name: "phone modal", width: 390, height: 844, docked: false },
];

for (const theme of ["light", "dark"]) {
  for (const mode of modes) {
    test(`${theme} ${mode.name} closes without introducing a backdrop or changing its controls`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: mode.width, height: mode.height });
      await page.addInitScript(({ theme, docked }) => {
        localStorage.setItem("atelier-theme", theme);
        localStorage.setItem("atelier-assistant-docked", String(docked));
      }, { theme, docked: mode.docked });
      await page.route("**/api/assistant/**", route => route.fulfill({ json: {
        configured: true, provider: "codex", model: "",
        providers: [{ id: "codex", installed: true }],
      } }));
      await page.goto("/learn/javascript/1");
      const launcher = page.getByRole("button", { name: "打开 AI 助教", exact: true });
      const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
      const prompt = page.getByRole("textbox", { name: "向 AI 助教提问" });
      await launcher.click();
      await prompt.fill("关闭再打开后保留的问题");
      await dialog.evaluate(async element => {
        await Promise.all(element.getAnimations().map(animation => animation.finished));
      });

      for (const action of ["button", "Escape"]) {
        await observeExit(page);
        if (action === "button") await dialog.getByRole("button", { name: "关闭助教", exact: true }).click();
        else await page.keyboard.press("Escape");
        const trace = await page.evaluate(() => (window as ObservedWindow).assistantExit!);
        await testInfo.attach(`${action}-exit-frames`, { body: JSON.stringify(trace, null, 2), contentType: "application/json" });
        expect(trace.frames.length).toBeGreaterThan(0);
        expect(trace.before.backdrop).toBe(mode.width <= 760);
        for (const frame of trace.frames) {
          expect(frame.backdrop, `${action}: exit must retain the original backdrop`).toBe(trace.before.backdrop);
          expect(frame.modal).toBe(trace.before.modal);
          expect(frame.header).toBe(trace.before.header);
          expect(frame.resizeHandles).toBe(trace.before.resizeHandles);
          // Floating windows fade at their saved position, including after a resize.
          if (mode.width > 760 && !mode.docked) {
            expect(frame.x).toBeCloseTo(trace.before.x, 1);
            expect(frame.y).toBeCloseTo(trace.before.y, 1);
            expect(frame.width).toBeCloseTo(trace.before.width, 1);
            expect(frame.height).toBeCloseTo(trace.before.height, 1);
          }
        }
        await expect(page.locator('[data-assistant-root][data-closing]')).toHaveCount(0);
        await expect(launcher).toBeFocused();
        await launcher.click();
        await expect(prompt).toHaveValue("关闭再打开后保留的问题");
        await dialog.evaluate(async element => {
          await Promise.all(element.getAnimations().map(animation => animation.finished));
        });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}
