import { expect, test } from "@playwright/test";
import { allCourses } from "../../scripts/courses";
import { practiceQuestions } from "../../src/content/practice";

test("print teaches sep and end explicitly, with default, empty, single-value and return-value examples", async ({ page }) => {
  await page.goto("/learn/python/1");
  const examples = page.getByRole("region", { name: "本课完整代码示例" });
  await expect(examples.getByRole("heading", { name: /sep：默认空格、自定义分隔与空分隔/ })).toBeVisible();
  await expect(examples).toContainText("逗号是分隔源码实参的语法");
  await expect(examples).toContainText("它不会把单词内部拆成A-d-a");
  await expect(examples).toContainText("上一次调用指定的end不会变成全局设置");
  const breakdown = page.getByRole("region", { name: "代码逐段讲解" });
  await expect(breakdown).toContainText('默认是一个空格 " "');
  await expect(breakdown).toContainText("数字会引发 TypeError");
  await page.locator("#lesson-exercise summary").click();
  await expect(page.locator("#lesson-exercise")).toContainText("唯一位置实参改为字符串");
});

test("lesson teaches complete examples, code meaning and execution before theory, with working section navigation", async ({ page }) => {
  await page.goto("/learn/python/2");
  const examples = page.getByRole("region", { name: "本课完整代码示例" });
  await expect(examples.getByRole("heading", { name: "先看完整代码" })).toBeVisible();
  await expect(examples.getByRole("heading", { name: /比较类型对象、类型名和返回值/ })).toBeVisible();
  const nav = page.getByRole("navigation", { name: "本课阅读导航" });
  await nav.getByRole("link", { name: "拆解", exact: true }).click();
  await expect(page.locator("#lesson-walkthrough")).toBeFocused();
  const explanation = page.getByRole("region", { name: "代码逐段讲解" });
  await expect(explanation).toContainText("<class 'int'>");
  await expect(explanation).toContainText("整数不可变");
  await expect(explanation).toContainText("print 返回 None");
  expect(await page.locator("#lesson-walkthrough").evaluate(element => Boolean(element.compareDocumentPosition(document.getElementById("lesson-theory")!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await nav.getByRole("link", { name: "Theory", exact: true }).click();
  await expect(page.locator("#lesson-theory")).toBeFocused();
  await expect(page.getByRole("region", { name: "本课 Theory 与应用边界" })).toContainText("bool 是 int 的子类");
  await nav.getByRole("link", { name: "练习", exact: true }).click();
  await expect(page.getByRole("button", { name: "开始这道练习" })).toBeInViewport();
});

test("a narrow phone can reach the explanation and theory anchors without horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/learn/python/2");
  const nav = page.getByRole("navigation", { name: "本课阅读导航" });
  await nav.getByRole("link", { name: "拆解", exact: true }).click();
  await expect(page.locator("#lesson-walkthrough")).toBeFocused();
  await nav.getByRole("link", { name: "Theory", exact: true }).click();
  await expect(page.locator("#lesson-theory")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});

test("DOM examples, answers and related examples execute in a sandboxed frame and match the documented output", async ({ page }) => {
  const lessons = (await allCourses()).flatMap(course => course.lessons).filter(lesson => lesson.runtime === "dom");
  await page.goto("/learn/javascript/10");
  const cases = lessons.flatMap(lesson => [
    { id: lesson.id + " example", code: lesson.code, expected: lesson.expected },
    { id: lesson.id + " answer", code: lesson.exercise.solution, expected: lesson.exercise.expected },
    ...lesson.guide!.variations.map(example => ({ ...example, id: lesson.id + " related" })),
  ]);
  const errors = await page.evaluate(async cases => {
    const failures: string[] = [];
    for (const example of cases) {
      const iframe = document.createElement("iframe");
      iframe.sandbox.add("allow-scripts"); document.body.append(iframe);
      const id = crypto.randomUUID();
      try {
        const output = await new Promise<{ stdout: string; error?: string }>((done, fail) => {
          const timeout = setTimeout(() => { window.removeEventListener("message", listener); fail(new Error("DOM example timed out")); }, 5000);
          const listener = (event: MessageEvent) => {
            if (event.source !== iframe.contentWindow || event.data?.id !== id) return;
            clearTimeout(timeout); window.removeEventListener("message", listener); done(event.data);
          };
          window.addEventListener("message", listener);
          const code = JSON.stringify(example.code).replace(/</g, "\\u003c");
          iframe.srcdoc = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'"><body><script>let stdout=''; console.log=(...values)=>{stdout+=values.map(value=>typeof value==='string'?value:JSON.stringify(value)??String(value)).join(' ')+'\\n';};try{new Function(${code})();parent.postMessage({id:${JSON.stringify(id)},stdout},'*');}catch(error){parent.postMessage({id:${JSON.stringify(id)},stdout,error:String(error)},'*');}</script>`;
        });
        if (output.error || output.stdout.trimEnd() !== example.expected?.trimEnd()) failures.push(`${example.id}: ${output.error ?? output.stdout}`);
      } finally { iframe.remove(); }
    }
    return failures;
  }, cases);
  expect(errors).toEqual([]);
  expect(cases.length).toBe(9);
});

test("every project reference file and command has an accessible explanation", async ({ page }) => {
  test.setTimeout(120000);
  for (const project of (await allCourses()).flatMap(course => course.projects)) {
    await page.goto(`/projects/${project.trackId}/${project.id}`);
    await expect(page.getByRole("heading", { name: "先理解项目的数据流" })).toBeVisible();
    await page.getByRole("button", { name: "完整参考实现", exact: true }).click();
    for (const file of project.files) {
      await page.getByRole("button", { name: file.name, exact: true }).click();
      const explanation = page.getByRole("region", { name: `${file.name} 参考代码解析`, exact: true });
      await expect(explanation.getByRole("heading", { name: "这份文件如何工作" })).toBeVisible();
      expect(await explanation.locator("li").count()).toBeGreaterThan(0);
    }
    await expect(page.getByRole("heading", { name: "项目 Theory 与边界" })).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});

test("every degree/intern code task explains both its starter defect and its reference solution", async ({ page }) => {
  test.setTimeout(120000);
  for (const question of practiceQuestions.filter(question => question.solution)) {
    await page.goto(`/practice/${question.id}`);
    await page.locator("details").filter({ has: page.locator("summary", { hasText: "参考解析与实现" }) }).locator("summary").click();
    const starter = page.getByRole("region", { name: "起始代码的问题解析" });
    const solution = page.getByRole("region", { name: "进阶参考代码逐段解析" });
    await expect(starter.getByRole("heading")).toBeAttached();
    await expect(solution.getByRole("heading", { name: "修复与实现逐段讲解" })).toBeAttached();
    expect(await starter.locator("li").count()).toBeGreaterThan(0);
    expect(await solution.locator("li").count()).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});
