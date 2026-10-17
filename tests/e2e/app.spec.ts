import { test, expect, type Page } from "@playwright/test";
import { allCourses } from "../../scripts/courses";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { spawn, spawnSync } from "node:child_process";
const root = process.cwd();
async function codeTab(page: Page) {
  const tab = page.getByRole("tab", { name: "代码", exact: true });
  if (await tab.isVisible()) await tab.click();
}
async function edit(page: Page, text: string, label = "代码编辑器") {
  await expect(page.locator(".editorMode")).toBeVisible();
  const plain = page.getByRole("button", { name: "纯文本模式", exact: true });
  if (await plain.isVisible()) await plain.click();
  await page.getByRole("textbox", { name: label, exact: true }).fill(text);
}
test("home, search, route and theme are connected", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "今天，学点新东西。" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "全部路线 12", exact: true }).click();
  await expect(page.locator('a[href^="/tracks/"]')).toHaveCount(12);
  await page.getByRole("button", { name: "切换深色主题" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/courses");
  await page.getByRole("textbox", { name: "搜索课程" }).fill("闭包");
  await expect(page.locator('a[href^="/learn/"]')).not.toHaveCount(0);
  await page.getByLabel("筛选语言").selectOption("javascript");
  await expect(
    page.getByRole("heading", { name: "词法作用域与闭包" }),
  ).toBeVisible();
  await page.getByRole("heading", { name: "词法作用域与闭包" }).click();
  await expect(page).toHaveURL(/learn\/javascript\/14/);
  expect(errors).toEqual([]);
});
test("Python really runs, judges, and restores drafts, quiz, notes and bookmarks", async ({
  page,
}) => {
  await page.goto("/learn/python/1");
  await codeTab(page);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("Hello, Python!", {
    timeout: 60000,
  });
  await page.getByRole("button", { name: "动手练习", exact: true }).click();
  await edit(page, 'print("Hello, Code Atelier!")');
  await page.getByRole("button", { name: "运行并检查" }).click();
  await expect(page.getByTestId("run-output")).toContainText("测试通过", {
    timeout: 60000,
  });
  await page.getByRole("button", { name: "收藏课程", exact: true }).click();
  await page.getByLabel("课程笔记").fill("用自己的话：print 写入 stdout。");
  await page
    .getByRole("button")
    .filter({ hasText: "Hello, Python!" })
    .last()
    .click();
  await page.reload();
  await codeTab(page);
  await expect(page.locator(".editorMode")).toBeVisible();
  const plain = page.getByRole("button", { name: "纯文本模式", exact: true });
  if (await plain.isVisible()) await plain.click();
  await expect(
    page.getByRole("textbox", { name: "代码编辑器", exact: true }),
  ).toHaveValue('print("Hello, Code Atelier!")');
  await expect(page.getByLabel("课程笔记")).toHaveValue(
    "用自己的话：print 写入 stdout。",
  );
  await expect(page.getByRole("button", { name: "取消收藏" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto("/library");
  await expect(page.getByText("用自己的话：print 写入 stdout。")).toBeVisible();
});
test("JavaScript errors, timeout, output cap, stop and rerun", async ({
  page,
}) => {
  await page.goto("/learn/javascript/1");
  await codeTab(page);
  await edit(page, 'throw new Error("intentional failure")');
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText(
    "intentional failure",
  );
  await edit(page, "while(true) {}");
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("执行超时", {
    timeout: 12000,
  });
  await edit(page, 'console.log("x".repeat(10001))');
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("输出超过");
  await edit(
    page,
    'await new Promise(resolve => setTimeout(resolve,4000)); console.log("STALE")',
  );
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await page.getByRole("button", { name: "停止", exact: true }).click();
  await edit(page, 'console.log(readline());console.log("fresh")');
  await page
    .locator("details")
    .filter({ has: page.getByLabel("标准输入", { exact: true }) })
    .locator("summary")
    .click();
  await page.getByLabel("标准输入").fill("Ada");
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("Ada\nfresh");
  await expect(page.getByTestId("run-output")).not.toContainText("STALE");
});
test("Three.js draws, animates, responds to resize, stops and reruns", async ({
  page,
}) => {
  await page.goto("/learn/three/9");
  await codeTab(page);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText(
    "animation running",
  );
  const canvas = page.getByLabel("Three.js 场景");
  await expect(canvas).toBeVisible();
  const before = await canvas.screenshot();
  await expect
    .poll(async () => Buffer.compare(before, await canvas.screenshot()))
    .not.toBe(0);
  await page.setViewportSize({ width: 1300, height: 900 });
  await expect(canvas).toHaveJSProperty(
    "width",
    await canvas.evaluate((c) => Math.round(c.getBoundingClientRect().width)),
  );
  await page.getByRole("button", { name: "停止", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "运行代码", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText(
    "animation running",
  );
});
test("DOM uses isolated preview and reports its actual output", async ({
  page,
}) => {
  await page.goto("/learn/javascript/13");
  await codeTab(page);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText("clicked");
  await expect(
    page
      .frameLocator('iframe[title="DOM 运行预览"]')
      .getByRole("button", { name: "点击我" }),
  ).toBeVisible();
});
test("backup preview merges safely, rejects malformed files and exports JSON", async ({
  page,
}) => {
  await page.goto("/settings");
  const input = page.getByLabel("导入学习数据");
  await input.setInputFiles({
    name: "valid.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        lessons: { "python-02": { notes: "imported note", updatedAt: 1 } },
        projects: {},
      }),
    ),
  });
  await expect(page.getByText("导入预览", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "确认合并记录" }).click();
  await expect(page.getByRole("status")).toContainText("导入完成");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出 JSON 备份" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^code-atelier-.*\.json$/);
  await file.saveAs(`${root}/test-results/backup.json`);
  expect(
    JSON.parse(await readFile(`${root}/test-results/backup.json`, "utf8"))
      .lessons["python-02"].notes,
  ).toBe("imported note");
  await input.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":999}'),
  });
  await expect(page.getByRole("status")).toContainText("版本不支持");
  await expect(
    page.getByRole("button", { name: "确认合并记录" }),
  ).not.toBeVisible();
  await page.goto("/learn/python/2");
  await expect(page.getByLabel("课程笔记")).toHaveValue("imported note");
});
test("motion, keyboard navigation and reduced-motion preference", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "今天，学点新东西。" }),
  ).toBeVisible();
  const card = page.locator('a[href="/tracks/python"]').first();
  await card.hover();
  await expect
    .poll(() => card.evaluate((el) => getComputedStyle(el).transform))
    .toBe("matrix(1, 0, 0, 1, 0, -3)");
  await page.getByRole("button", { name: "全部路线 12", exact: true }).click();
  await expect(page.locator('a[href^="/tracks/"]')).toHaveCount(12);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await card.evaluate((el) => getComputedStyle(el).animationName)).toBe(
    "none",
  );
  await page.getByRole("link", { name: "开始我的学习", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/learn/python/1");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "课程目录" }).click();
  await expect(
    page.getByRole("heading", { name: "Python 课程目录" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "关闭课程目录", exact: true })
    .last()
    .click();
  await expect(
    page.getByRole("heading", { name: "Python 课程目录" }),
  ).not.toBeVisible();
});
test("all 24 Three.js lessons and related examples reach their first rendered frame", async ({
  page,
}) => {
  test.setTimeout(120000);
  const lessons = (await allCourses()).find(
    (c) => c.lessons[0].trackId === "three",
  )!.lessons;
  await page.goto("/learn/three/1");
  const failures = await page.evaluate(async (lessons) => {
    const path = "/src/runners/adapter.ts";
    const { WorkerRunner } = await import(/* @vite-ignore */ path);
    const errors: string[] = [];
    for (const lesson of lessons) {
      const cases = [{ code: lesson.code, expected: lesson.expected }, ...(lesson.guide?.variations ?? [])];
      for (const [index, sample] of cases.entries()) {
      const element = document.createElement("canvas");
      element.width = 400;
      element.height = 300;
      document.body.append(element);
      const runner = new WorkerRunner("three");
      const result = await runner.run({
        code: sample.code,
        stdin: "",
        baseURL: location.origin + "/",
        canvas: element.transferControlToOffscreen(),
        width: 400,
        height: 300,
      });
      if (
        result.status !== "success" ||
        result.stdout.trimEnd() !== sample.expected?.trimEnd()
      )
        errors.push(`${lesson.id} example ${index}: ${result.stderr} / ${result.stdout}`);
      runner.stop();
      element.remove();
      }
    }
    return errors;
  }, lessons);
  expect(failures).toEqual([]);
});
test("unsupported WebGL keeps learning and downloading available", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "OffscreenCanvas", {
      value: undefined,
      configurable: true,
    });
  });
  await page.goto("/learn/three/1");
  await codeTab(page);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(page.getByTestId("run-output")).toContainText(
    "未提供 WebGL 2 或 OffscreenCanvas",
  );
  await expect(page.getByRole("button", { name: "下载代码" })).toBeEnabled();
});
test("JavaScript and Three.js project reference files work as independent apps", async ({
  page,
}) => {
  const courses = await allCourses();
  for (const id of ["javascript", "three"]) {
    const course = courses.find((c) => c.lessons[0].trackId === id)!;
    for (const project of course.projects) {
      const folder = `${root}/.cache/project-previews/${project.id}`;
      await mkdir(folder, { recursive: true });
      for (const file of project.files) {
        const path = `${folder}/${file.name}`;
        const existing = await readFile(path, "utf8").catch(() => null);
        // Rewriting a loaded, identical fixture can trigger a Vite HMR reload during a form action.
        if (existing !== file.solution) await writeFile(path, file.solution);
      }
      await page.goto(`/.cache/project-previews/${project.id}/index.html`);
      if (project.id === "javascript-guided") {
        await page.getByLabel("任务标题").fill("Learn functions");
        await page.getByRole("button", { name: "新增", exact: true }).click();
        await page.getByRole("button", { name: "○ Learn functions" }).click();
        await page.reload();
        await expect(
          page.getByRole("button", { name: "✓ Learn functions" }),
        ).toBeVisible();
      } else if (project.id === "javascript-independent") {
        await expect(page.locator("svg text")).toContainText([
          "book: 10",
          "pen: 2",
        ]);
        await page.locator("#file").setInputFiles({
          name: "bad.json",
          mimeType: "application/json",
          buffer: Buffer.from('[{"name":"bad","value":-1}]'),
        });
        await expect(page.getByRole("alert")).toContainText("必须非负");
      } else {
        await expect(page.locator("canvas")).toBeVisible();
        const before = await page.locator("canvas").screenshot();
        await expect
          .poll(async () =>
            Buffer.compare(before, await page.locator("canvas").screenshot()),
          )
          .not.toBe(0);
      }
    }
  }
});
test("PHP project forms validate, escape, persist and toggle tasks over HTTP", async ({
  page,
}) => {
  test.skip(
    Boolean(spawnSync("php", ["--version"], { encoding: "utf8" }).error),
    "PHP toolchain is not installed",
  );
  const course = (await allCourses()).find(
    (c) => c.lessons[0].trackId === "php",
  )!;
  for (const [index, project] of course.projects.entries()) {
    const folder = `${root}/.cache/php-http/${Date.now()}/${project.id}`;
    await mkdir(folder, { recursive: true });
    for (const file of project.files)
      await writeFile(`${folder}/${file.name}`, file.solution);
    const port = 18143 + index;
    const server = spawn("php", ["-S", `127.0.0.1:${port}`, "-t", folder], {
      cwd: folder,
      stdio: "ignore",
      windowsHide: true,
    });
    try {
      await expect
        .poll(async () => {
          try {
            return (await fetch(`http://127.0.0.1:${port}/index.php`)).status;
          } catch {
            return 0;
          }
        })
        .toBe(200);
      await page.goto(`http://127.0.0.1:${port}/index.php`);
      if (project.guided) {
        await page.getByLabel("name", { exact: true }).fill("<b>Ada</b>");
        await page.getByLabel("email", { exact: true }).fill("invalid");
        await page.getByLabel("age", { exact: true }).fill("20");
        await page
          .getByRole("button", { name: "验证输入", exact: true })
          .click();
        await expect(page.getByRole("alert")).toContainText("Invalid email");
        await page.getByLabel("email", { exact: true }).fill("ada@example.com");
        await page
          .getByRole("button", { name: "验证输入", exact: true })
          .click();
        await expect(
          page.getByText("已验证：<b>Ada</b> / ada@example.com"),
        ).toBeVisible();
        await expect(page.locator("b")).toHaveCount(0);
      } else {
        await page.getByLabel("任务标题").fill("Learn PDO");
        await page.getByRole("button", { name: "新增", exact: true }).click();
        await expect(page.getByText("Learn PDO")).toBeVisible();
        await page.getByRole("button", { name: "待完成", exact: true }).click();
        await page.reload();
        await expect(
          page.getByRole("button", { name: "已完成", exact: true }),
        ).toBeVisible();
      }
    } finally {
      server.kill();
    }
  }
});
test("project steps, drafts and reference files persist independently", async ({
  page,
}) => {
  await page.goto("/projects/python/python-guided");
  await page.getByRole("checkbox").first().check();
  await edit(page, 'print("my project")', "项目代码");
  await page.getByRole("button", { name: "完整参考实现" }).click();
  await expect(page.locator("pre")).toContainText(["argparse"]);
  await page.getByRole("button", { name: "我的实现", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await expect(page.locator(".editorMode")).toBeVisible();
  if (await page.getByRole("button", { name: "纯文本模式" }).isVisible())
    await page.getByRole("button", { name: "纯文本模式" }).click();
  await expect(
    page.getByRole("textbox", { name: "项目代码", exact: true }),
  ).toHaveValue('print("my project")');
});
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
]) {
  test(`responsive pages and equal-height cards ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const path of [
      "/",
      "/courses",
      "/tracks/python",
      "/compare",
      "/library",
      "/settings",
      "/projects/python/python-guided",
      "/learn/javascript/1",
    ]) {
      await page.goto(path);
      await expect(page.locator("main")).toBeVisible();
      await expect(page.locator("main")).not.toContainText("正在读取本机");
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        )
        .toBe(true);
    }
    await page.goto("/");
    await expect(page.locator('a[href^="/tracks/"]')).toHaveCount(5);
    const boxes = await page
      .locator('a[href^="/tracks/"]')
      .evaluateAll((nodes) =>
        nodes.map((n) => {
          const r = n.getBoundingClientRect();
          return { top: r.top, height: r.height };
        }),
      );
    for (const box of boxes)
      for (const other of boxes.filter((b) => Math.abs(b.top - box.top) < 2))
        expect(Math.abs(box.height - other.height)).toBeLessThanOrEqual(1);
    await page.screenshot({
      path: `test-results/home-${viewport.width}.png`,
      fullPage: true,
      animations: "disabled",
    });
    if (viewport.width <= 760) {
      await page.getByRole("button", { name: "打开导航" }).click();
      await expect(
        page.getByRole("navigation", { name: "主要导航" }),
      ).toBeVisible();
      await page
        .getByRole("button", { name: "关闭导航", exact: true })
        .last()
        .click();
      await expect(
        page.getByRole("navigation", { name: "主要导航" }),
      ).not.toBeVisible();
    } else {
      await expect(
        page.getByRole("button", { name: "关闭导航", exact: true }),
      ).not.toBeVisible();
      await expect(
        page.getByRole("button", { name: "打开导航" }),
      ).not.toBeVisible();
    }
  });
}
test("all browser lesson examples, related examples and reference solutions run with real runtimes", async ({
  page,
}) => {
  test.setTimeout(300000);
  const courses = await allCourses();
  const lessons = courses
    .flatMap((c) => c.lessons)
    .filter((l) => l.runtime === "python" || l.runtime === "javascript");
  await page.goto("/learn/javascript/1");
  const results = await page.evaluate(async (lessons) => {
    const adapterPath = "/src/runners/adapter.ts";
    const modules = await Promise.all([import(/* @vite-ignore */ adapterPath)]);
    const Runner = modules[0].WorkerRunner;
    const failures: string[] = [];
    let checked = 0;
    for (const lesson of lessons) {
      const cases = [
        { mode: "example", code: lesson.code, stdin: lesson.stdin, expected: lesson.expected },
        { mode: "solution", code: lesson.exercise.solution, stdin: lesson.exercise.stdin, expected: lesson.exercise.expected },
        ...(lesson.guide?.variations ?? []).map((example, index) => ({ mode: `related ${index+1}`, code: example.code, stdin: example.stdin ?? "", expected: example.expected ?? "" })),
      ];
      for (const { mode, code, stdin, expected } of cases) {
        const runner = new Runner(lesson.runtime);
        const result = await runner.run({
          code,
          stdin,
          baseURL: location.origin + "/",
        });
        if (
          result.status !== "success" ||
          result.stdout.trimEnd() !== expected.trimEnd()
        )
          failures.push(
            `${lesson.id} ${mode}: ${result.stderr} expected ${JSON.stringify(expected)}, got ${JSON.stringify(result.stdout)}`,
          );
        checked++;
        runner.stop();
      }
    }
    return { failures, checked };
  }, lessons);
  expect(results.failures).toEqual([]);
  expect(lessons.length).toBe(45);
  expect(results.checked).toBe(lessons.reduce((total, lesson) => total + 2 + (lesson.guide?.variations.length ?? 0), 0));
});
