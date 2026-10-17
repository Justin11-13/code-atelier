import { expect, test, type Locator, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

type Sample = { at: number; x: number; opacity: number; properties: string[] };
type ProbeWindow = Window & { motionProbe?: Promise<Sample[]>; composerMotion?: Promise<number[]> };

async function traceMotion(page: Page, target: Locator, action: () => Promise<unknown>) {
  await target.evaluate(element => {
    (window as ProbeWindow).motionProbe = new Promise(resolve => {
      const samples: Sample[] = [];
      let start = 0;
      const tick = () => {
        const animations = element.getAnimations({ subtree: true });
        const indicator = element.querySelector<HTMLElement>("[data-motion-indicator]") ?? element;
        const relevant = indicator === element ? animations : animations.filter(animation => animation.effect instanceof KeyframeEffect && animation.effect.target === indicator);
        const properties = relevant.flatMap(animation => animation.effect instanceof KeyframeEffect
          ? animation.effect.getKeyframes().flatMap(frame => Object.keys(frame).filter(key => !["offset", "computedOffset", "easing", "composite"].includes(key))) : []);
        samples.push({ at: performance.now() - start, x: indicator.getBoundingClientRect().x, opacity: Number(getComputedStyle(indicator).opacity), properties });
        if (performance.now() - start > 450) resolve(samples);
        else requestAnimationFrame(tick);
      };
      const begin = () => {
        document.removeEventListener("pointerdown", begin, true);
        document.removeEventListener("keydown", begin, true);
        start = performance.now();
        requestAnimationFrame(tick);
      };
      document.addEventListener("pointerdown", begin, true);
      document.addEventListener("keydown", begin, true);
    });
  });
  await action();
  return page.evaluate(() => (window as ProbeWindow).motionProbe!);
}

async function aligned(group: Locator) {
  await expect.poll(() => group.evaluate(element => {
    const selected = element.querySelector<HTMLElement>(':scope > [aria-pressed="true"], :scope > [aria-selected="true"], :scope > [aria-current]');
    const indicator = element.querySelector<HTMLElement>("[data-motion-indicator]")!;
    if (!selected || !indicator) return false;
    const parent = element.getBoundingClientRect(), bounds = indicator.getBoundingClientRect();
    return Math.abs(bounds.x - (parent.x + element.clientLeft + selected.offsetLeft - element.scrollLeft)) < 1
      && Math.abs(bounds.y - (parent.y + element.clientTop + selected.offsetTop - element.scrollTop)) < 1
      && Math.abs(bounds.width - selected.offsetWidth) < 1
      && Math.abs(bounds.height - selected.offsetHeight) < 1;
  })).toBe(true);
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/assistant/**", route => route.fulfill({ json: route.request().url().endsWith("config")
    ? { configured: true, provider: "codex", model: "", providers: [{ id: "codex", installed: true }] }
    : { answer: "## 动效测试\n\n```js\nconsole.log(1)\n```", provider: "codex" } }));
});

for (const theme of ["light", "dark"]) {
  for (const width of [1440, 800, 390]) {
    test(`${theme} ${width}px selection moves smoothly, retargets and stays aligned`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(theme => localStorage.setItem("atelier-theme", theme), theme);
      await page.goto("/compare");
      const group = page.getByRole("group", { name: "选择对照概念" });
      await aligned(group);
      const samples = await traceMotion(page, group, () => group.getByRole("button", { name: "集合", exact: true }).click());
      expect(samples.some(sample => sample.properties.includes("transform"))).toBe(true);
      expect(new Set(samples.map(sample => Math.round(sample.x))).size).toBeGreaterThan(2);
      await aligned(group);
      // Change direction before the previous movement can finish.
      await group.getByRole("button", { name: "异步", exact: true }).click();
      await group.getByRole("button", { name: "类型", exact: true }).click();
      await page.mouse.move(0, 0);
      await aligned(group);
      await page.setViewportSize({ width: Math.max(320, width - 60), height: 720 });
      await aligned(group);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `test-results/motion-compare-${theme}-${width}.png` });
    });
  }
}

test("home and course filters animate new items and preserve existing card nodes", async ({ page }) => {
  await page.goto("/");
  const group = page.getByRole("group", { name: "学习路线范围" });
  const card = await page.locator('[data-motion-list] a[href="/tracks/python"]').elementHandle();
  const list = page.locator("[data-motion-list]").first();
  await group.evaluate(element => element.scrollIntoView({ block: "start", behavior: "instant" }));
  await page.evaluate(() => window.scrollBy({ top: -100, behavior: "instant" }));
  const samples = await traceMotion(page, list, () => group.getByRole("button", { name: "全部路线" }).click());
  expect(samples.some(sample => sample.properties.includes("opacity"))).toBe(true);
  expect(await card!.evaluate(element => element.isConnected)).toBe(true);
  await expect(list.locator(":scope > a")).toHaveCount(12);
  await group.getByRole("button", { name: "优先学习" }).click();
  await aligned(group);
  await page.goto("/courses");
  await page.getByRole("combobox", { name: "筛选语言" }).selectOption("javascript");
  await expect(page.locator("[data-motion-list] > a")).toHaveCount(1);
  await page.getByRole("combobox", { name: "筛选语言" }).selectOption("all");
  await expect(page.locator("[data-motion-list] > a")).toHaveCount(12);
});

test("press feedback, keyboard selection, disclosures, copy and focus mode keep their contracts", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/learn/javascript/1");
  const copy = page.getByRole("button", { name: "复制示例代码", exact: true }).first();
  await copy.scrollIntoViewIfNeeded();
  const box = (await copy.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect.poll(() => copy.evaluate(element => Number(getComputedStyle(element).scale))).toBeLessThan(1);
  await page.mouse.up();
  await expect(copy).toHaveAttribute("data-motion-feedback", "success");
  await expect.poll(() => copy.evaluate(element => getComputedStyle(element).scale === "none" ? 1 : Number(getComputedStyle(element).scale))).toBe(1);
  const tabs = page.getByRole("group", { name: "代码模式" });
  await tabs.getByRole("button", { name: "动手练习" }).focus();
  await page.keyboard.press("Enter");
  await aligned(tabs);
  const disclosure = page.locator("details").filter({ has: page.locator("summary", { hasText: "预期输出" }) }).last();
  await disclosure.locator("summary").click();
  await expect(disclosure).toHaveAttribute("open", "");
  expect(await disclosure.evaluate(element => getComputedStyle(element, "::details-content").transitionProperty)).toContain("block-size");
  await disclosure.locator("summary").click();
  await expect(disclosure).not.toHaveAttribute("open", "");
  const focus = page.getByRole("button", { name: "专注模式", exact: true });
  await focus.click();
  await expect(focus).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-floating-dock]")).toHaveAttribute("data-compact", "true");
  await focus.click();
  await expect(focus).toHaveAttribute("aria-pressed", "false");
});

test("project files, reference mode and graphics engine have a measured moving selection", async ({ page }) => {
  await page.goto("/projects/python/python-guided");
  const files = page.getByRole("group", { name: "项目文件", exact: true });
  await aligned(files);
  const buttons = files.getByRole("button");
  if (await buttons.count() > 1) await buttons.nth(1).click();
  await aligned(files);
  const mode = page.getByRole("group", { name: "项目代码模式" });
  await mode.getByRole("button", { name: "完整参考实现", exact: true }).click();
  await aligned(mode);
  await mode.getByRole("button", { name: "我的实现", exact: true }).click();
  await aligned(mode);
  await page.goto("/lab/graphics");
  const engine = page.getByRole("group", { name: "图形引擎" });
  await engine.getByRole("button", { name: "WebGL 2 GLSL 与管线" }).click();
  await aligned(engine);
  await expect(page).toHaveURL(/engine=webgl/);
});

test("mobile tabs and navigation work with touch and keyboard throughout the transitions", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:5174/learn/javascript/1");
  const tabs = page.getByRole("tablist", { name: "学习区域" });
  await tabs.getByRole("tab", { name: "代码", exact: true }).tap();
  await aligned(tabs);
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "结果", exact: true })).toHaveAttribute("aria-selected", "true");
  await aligned(tabs);
  const navigation = page.getByRole("navigation", { name: "主要导航", exact: true });
  await expect(navigation.getByRole("link")).toHaveCount(7);
  await navigation.getByRole("link", { name: "设置与数据", exact: true }).tap();
  await expect(page).toHaveURL("http://127.0.0.1:5174/settings");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

test("reduced motion disables CSS and active JavaScript animations and removes closing panels immediately", async ({ page }) => {
  await page.goto("/compare");
  const group = page.getByRole("group", { name: "选择对照概念" });
  await group.getByRole("button", { name: "异步", exact: true }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await aligned(group);
  await group.getByRole("button", { name: "集合", exact: true }).click();
  await aligned(group);
  expect(await group.evaluate(element => element.getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length)).toBe(0);
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "页面 AI 助教" });
  await expect(dialog).toBeVisible();
  const immediate = await dialog.evaluate(element => {
    element.querySelector<HTMLButtonElement>('[aria-label="关闭助教"]')!.click();
    return new Promise<boolean>(resolve => requestAnimationFrame(() => resolve(!element.isConnected)));
  });
  expect(immediate).toBe(true);
  expect(await page.evaluate(() => document.getAnimations().filter(animation => animation.playState === "running").length)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator('[aria-labelledby="assistant-title"]')).toHaveCount(0);
});

test("all page families render motion controls with no overflow or JavaScript errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const routes = ["/", "/courses", "/tracks/python", "/compare", "/library", "/settings", "/practice", "/projects/python/python-guided", "/lab/graphics?engine=webgl", "/learn/php/1"];
  // Use an actual practice link, because question identifiers belong to the content model.
  await page.goto("/practice");
  const practice = await page.locator('main a[href^="/practice/"]').first().getAttribute("href");
  routes.splice(7, 0, practice!);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("main h1").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: ${route}`).toBe(true);
      expect(await page.locator("main > div").evaluate(element => getComputedStyle(element).opacity)).toBe("1");
    }
  }
  expect(errors).toEqual([]);
});

test("warm selection animation uses compositor properties and records real frame timing", async ({ page }) => {
  await page.goto("/compare");
  const group = page.getByRole("group", { name: "选择对照概念" });
  await group.getByRole("button", { name: "集合", exact: true }).click();
  await aligned(group);
  const samples = await traceMotion(page, group, () => group.getByRole("button", { name: "类型", exact: true }).click());
  const intervals = samples.slice(1).map((sample, index) => sample.at - samples[index].at).sort((a, b) => a - b);
  const report = { samples: samples.length, p95FrameMs: intervals[Math.floor(intervals.length * .95)], maximumFrameMs: intervals.at(-1), frames: samples };
  await mkdir("test-results/motion-evidence", { recursive: true });
  await writeFile("test-results/motion-evidence/selection-frames.json", JSON.stringify(report, null, 2));
  const indicatorProperties = [...new Set(samples.flatMap(sample => sample.properties))];
  expect(indicatorProperties).toEqual(["transform"]);
  expect(samples.some(sample => sample.properties.includes("transform"))).toBe(true);
  expect(samples.every(sample => sample.opacity === 1)).toBe(true);
});

test("composer grows and shrinks through intermediate heights while reduced motion remains immediate", async ({ page }) => {
  await page.goto("/learn/javascript/1");
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  const input = page.getByRole("textbox", { name: "向 AI 助教提问" });
  for (const reduced of [false, true]) {
    await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
    for (const value of ["一行问题\n二行问题\n三行问题\n四行问题\n五行问题", ""]) {
      await input.evaluate(element => {
        Object.assign(window, { composerMotion: new Promise<number[]>(resolve => {
          element.addEventListener("input", () => {
            const start = performance.now(), heights: number[] = [];
            const sample = () => {
              heights.push(element.getBoundingClientRect().height);
              if (performance.now() - start >= 350) resolve(heights);
              else requestAnimationFrame(sample);
            };
            requestAnimationFrame(sample);
          }, { once: true });
        }) });
      });
      await input.fill(value);
      const heights = await page.evaluate(() => (window as ProbeWindow).composerMotion!);
      const distinct = new Set(heights.map(height => Math.round(height)));
      if (reduced) expect(distinct.size).toBe(1);
      else expect(distinct.size).toBeGreaterThan(2);
      if (value) expect(heights.at(-1)).toBeGreaterThan(80);
      else expect(heights.at(-1)).toBeLessThanOrEqual(36);
    }
  }
});

test("focus mode reverses an unfinished transition from its current visual height", async ({ page }) => {
  await page.goto("/learn/javascript/1");
  const result = await page.getByRole("button", { name: "专注模式", exact: true }).evaluate(async button => {
    const surface = document.querySelector<HTMLElement>("[data-floating-header]")!;
    (button as HTMLButtonElement).click();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const before = surface.getBoundingClientRect().height;
    (button as HTMLButtonElement).click();
    const after = surface.getBoundingClientRect().height;
    await Promise.allSettled(surface.getAnimations().map(animation => animation.finished));
    return { before, after, final: surface.getBoundingClientRect().height, active: button.getAttribute("aria-pressed") };
  });
  expect(Math.abs(result.before - result.after)).toBeLessThan(1);
  expect(result.active).toBe("false");
  expect(result.final).toBeGreaterThanOrEqual(55);
});
