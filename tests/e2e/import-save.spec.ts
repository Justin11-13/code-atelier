import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const backup = {
  version: 1,
  lessons: {
    "python-01": { completion: "passed", notes: "durable import", updatedAt: 1 },
    "python-02": { completion: "self", updatedAt: 2 },
  },
  projects: {},
};

async function preview(page: Page, name = "durable-progress.json") {
  await page.getByLabel("导入学习数据").setInputFiles({
    name,
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await expect(page.getByRole("button", { name: "确认合并记录", exact: true })).toBeVisible();
}

async function holdWrites(page: Page) {
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const control = window as unknown as { releaseImportLock: boolean };
    control.releaseImportLock = false;
    const request = indexedDB.open("code-atelier", 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction("learning", "readwrite");
      const hold = () => {
        const read = transaction.objectStore("learning").get("state");
        read.onsuccess = () => { if (!control.releaseImportLock) hold(); };
      };
      transaction.oncomplete = () => database.close();
      hold();
      resolve();
    };
  }));
}

async function releaseWrites(page: Page) {
  await page.evaluate(() => {
    (window as unknown as { releaseImportLock: boolean }).releaseImportLock = true;
  });
}

test("import only reports completion after its real IndexedDB transaction commits, then survives full navigation", async ({ page }) => {
  await page.goto("/settings");
  await preview(page);
  await holdWrites(page);
  await page.getByRole("button", { name: "确认合并记录", exact: true }).click();
  const notice = page.getByRole("status");
  await expect(notice).toContainText("正在保存导入记录");
  await expect(notice).not.toContainText("导入完成");
  await releaseWrites(page);
  await expect(notice).toContainText("导入完成");
  await page.goto("/tracks/python");
  await expect(page.getByRole("progressbar", { name: "路线完成进度" })).toHaveAttribute("aria-valuenow", "2");
  await page.goto("/learn/python/1");
  await expect(page.getByLabel("课程笔记", { exact: true })).toHaveValue("durable import");
});

test("failed import storage keeps merged data available for JSON export and never claims completion", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException("Storage blocked for import test", "SecurityError");
    };
  });
  await page.goto("/settings");
  await preview(page);
  await page.getByRole("button", { name: "确认合并记录", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("保存失败");
  await expect(page.getByRole("status")).toContainText("导出 JSON 备份");
  await expect(page.getByRole("status")).not.toContainText("导入完成");
  await expect(page.getByLabel("本机学习记录概览")).toContainText("完成课程2 / 288");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "导出 JSON 备份", exact: true }).click();
  const output = testInfo.outputPath("memory-import-backup.json");
  await (await downloading).saveAs(output);
  const exported = JSON.parse(await readFile(output, "utf8"));
  expect(exported.lessons["python-01"].notes).toBe("durable import");
  expect(exported.lessons["python-02"].completion).toBe("self");
});

test("finishing an earlier import does not overwrite a newly selected backup or its cancellation notice", async ({ page }) => {
  await page.goto("/settings");
  await preview(page);
  await holdWrites(page);
  await page.getByRole("button", { name: "确认合并记录", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("正在保存导入记录");
  await preview(page, "next-backup.json");
  await releaseWrites(page);
  await expect(page.getByText("next-backup.json", { exact: true })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("文件验证成功");
  await expect(page.getByRole("status")).not.toContainText("导入完成");
  await page.getByRole("button", { name: "取消导入", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("已取消导入");
});
