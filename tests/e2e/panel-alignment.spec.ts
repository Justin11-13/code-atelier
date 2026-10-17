import { expect, test, type Locator, type Page } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

const backup = {
  version: 1,
  lessons: { "python-02": { notes: "alignment backup", updatedAt: 1 } },
  projects: {},
};

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return box!;
}

async function expectAligned(first: Locator, second: Locator) {
  const [a, b] = await Promise.all([bounds(first), bounds(second)]);
  expect(Math.abs(a.y - b.y), "同一行卡片或操作的顶部").toBeLessThanOrEqual(1);
  expect(
    Math.abs(a.y + a.height - b.y - b.height),
    "同一行卡片或操作的底部",
  ).toBeLessThanOrEqual(1);
}

async function selectBackup(page: Page) {
  await page.getByLabel("导入学习数据", { exact: true }).setInputFiles({
    name: "panel-alignment-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await expect(
    page.getByRole("heading", { name: "导入预览", exact: true }),
  ).toBeVisible();
}

for (const width of [1440, 768]) {
  test(`backup cards and their primary actions remain aligned before and after preview at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 900 });
    await page.goto("/settings");
    const exporting = page.getByRole("button", {
      name: "导出 JSON 备份",
      exact: true,
    });
    const importing = page.getByLabel("导入学习数据", { exact: true });
    const exportCard = exporting.locator("xpath=ancestor::section[1]");
    const importCard = importing.locator("xpath=ancestor::section[1]");
    const chooseFile = importing.locator("..");
    await expect(exporting).toBeVisible();
    await expectAligned(exportCard, importCard);
    await expectAligned(exporting, chooseFile);
    const before = await bounds(exportCard);

    await selectBackup(page);
    await expectAligned(exportCard, importCard);
    await expectAligned(exporting, chooseFile);
    const after = await bounds(exportCard);
    expect(Math.abs(before.y + before.height - after.y - after.height)).toBeLessThanOrEqual(1);
    const preview = page.getByRole("heading", { name: "导入预览", exact: true }).locator("..");
    const previewBox = await bounds(preview);
    expect(previewBox.y).toBeGreaterThanOrEqual(after.y + after.height);
    await expect(page.getByRole("button", { name: "确认合并记录", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "取消导入", exact: true }).click();
    await expectAligned(exportCard, importCard);
    await expectAligned(exporting, chooseFile);
  });
}

test("project task/file cards and acceptance/run cards share visible boundaries in both implementations", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/projects/python/python-guided");
  await expect(page.locator(".editorMode")).toBeVisible();
  const tasks = page.getByRole("region", { name: "项目任务与验收", exact: true }).locator(":scope > div");
  const files = page.getByRole("region", { name: "项目文件与运行", exact: true }).locator(":scope > div");
  const verifyRows = async () => {
    await expectAligned(tasks.nth(0), files.nth(0));
    await expectAligned(tasks.nth(1), files.nth(1));
  };
  await verifyRows();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await verifyRows();
  await page.getByRole("button", { name: "完整参考实现", exact: true }).click();
  await expect(page.locator("pre").first()).toContainText("argparse");
  await verifyRows();
  await page.getByRole("button", { name: "我的实现", exact: true }).click();
  await verifyRows();
  await page.getByRole("button", { name: "已运行并核对全部要求", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("已记录为项目自评完成");
  await verifyRows();
});

test("backup preview and all project panels retain their natural mobile flow without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/settings");
  await selectBackup(page);
  await expect(page.getByRole("button", { name: "确认合并记录", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto("/projects/python/python-guided");
  await expect(page.getByRole("textbox", { name: "项目代码", exact: true })).toBeVisible();
  const tasks = page.getByRole("region", { name: "项目任务与验收", exact: true }).locator(":scope > div");
  const files = page.getByRole("region", { name: "项目文件与运行", exact: true }).locator(":scope > div");
  const panels = [await bounds(tasks.nth(0)), await bounds(tasks.nth(1)), await bounds(files.nth(0)), await bounds(files.nth(1))];
  for (let index = 1; index < panels.length; index++) {
    expect(panels[index].y).toBeGreaterThanOrEqual(panels[index - 1].y + panels[index - 1].height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("graphics cards and output stay aligned through ready, running, errors, long logs and stopping", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/lab/graphics");
  await expect(page.locator(".editorMode")).toBeVisible();
  const codeCard = page.getByRole("region", { name: "图形代码区", exact: true });
  const preview = page.getByRole("region", { name: "实时图形预览", exact: true });
  const resultCard = preview.locator("..");
  const output = page.getByRole("log", { name: "图形运行输出", exact: true });
  await expectAligned(codeCard, resultCard);
  const initialOutput = await bounds(output);
  const verify = async () => {
    await expectAligned(codeCard, resultCard);
    const currentOutput = await bounds(output);
    expect(Math.abs(initialOutput.y - currentOutput.y), "输出区域不随运行状态跳动").toBeLessThanOrEqual(1);
  };
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  const editor = page.getByRole("textbox", { name: "图形代码编辑器", exact: true });
  const initial = await editor.inputValue();
  await page.getByRole("button", { name: "运行场景", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "running");
  await verify();
  await editor.fill('throw new Error("alignment failure");');
  await page.getByRole("button", { name: "运行场景", exact: true }).click();
  await expect(preview.getByRole("alert")).toContainText("alignment failure");
  await verify();
  await editor.fill('report(Array.from({length:150},(_,i)=>"line "+i).join(String.fromCharCode(10)));\n' + initial);
  await page.getByRole("button", { name: "运行场景", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "running");
  await expect(output).toContainText("line 149");
  await verify();
  const log = await output.evaluate(node => ({ visible: node.clientHeight, content: node.scrollHeight }));
  expect(log.visible).toBeLessThanOrEqual(100);
  expect(log.content).toBeGreaterThan(log.visible);
  await page.getByRole("button", { name: "停止场景与实时预览", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "stopped");
  await verify();
});
