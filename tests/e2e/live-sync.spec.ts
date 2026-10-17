import { expect, test } from "@playwright/test";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { startLiveDesktopServer } from "../../desktop/live-server";

test("live service applies frontend HMR and backend source updates, then reconnects on the same origin", async ({ page }) => {
  const directory = resolve(".cache/live-browser-qa", crypto.randomUUID());
  await mkdir(resolve(directory, "scripts"), { recursive: true });
  await copyFile("scripts/desktop-live-server.mjs", resolve(directory, "scripts/desktop-live-server.mjs"));
  await writeFile(resolve(directory, "package.json"), '{"name":"code-atelier","type":"module","private":true}');
  await writeFile(resolve(directory, "index.html"), '<meta charset="utf-8"><meta name="application-name" content="Code Atelier"><h1>Live QA</h1><input aria-label="持久草稿"><script type="module" src="/main.js"></script>');
  const moduleCode = (value: string) => `document.documentElement.dataset.live = "${value}"; if (import.meta.hot) import.meta.hot.accept();`;
  await writeFile(resolve(directory, "main.js"), moduleCode("before"));
  await writeFile(resolve(directory, "backend.mjs"), 'export const version = "before";');
  await writeFile(resolve(directory, "vite.config.mjs"), `import { version } from './backend.mjs';
export default { optimizeDeps: { noDiscovery: true, include: [] }, plugins: [{name:'live-qa-backend', configureServer(server) {server.middlewares.use((request,response,next) => {if(request.url !== '/api/version') return next(); response.setHeader('Content-Type','application/json'); response.end(JSON.stringify({version}));});}}] };`);
  let local = await startLiveDesktopServer({ directory, port: 5192 });
  try {
    await page.goto(local.origin);
    await expect(page.locator("html")).toHaveAttribute("data-live", "before");
    await page.getByRole("textbox", { name: "持久草稿" }).fill("HMR 保留未提交输入");
    const marker = await page.evaluate(() => { const value = crypto.randomUUID(); Object.assign(window, { liveMarker: value }); return value; });
    await writeFile(resolve(directory, "main.js"), moduleCode("after"));
    await expect(page.locator("html")).toHaveAttribute("data-live", "after");
    expect(await page.evaluate(() => (window as Window & { liveMarker?: string }).liveMarker)).toBe(marker);
    await expect(page.getByRole("textbox", { name: "持久草稿" })).toHaveValue("HMR 保留未提交输入");
    await writeFile(resolve(directory, "backend.mjs"), 'export const version = "after";');
    await expect.poll(async () => {
      try { return (await (await fetch(local.origin + "/api/version")).json()).version; } catch { return "restarting"; }
    }).toBe("after");
    await local.close();
    await expect(fetch(local.origin)).rejects.toThrow();
    local = await startLiveDesktopServer({ directory, port: 5192 });
    await page.goto(local.origin);
    await expect(page.locator("html")).toHaveAttribute("data-live", "after");
    expect((await (await fetch(local.origin + "/api/version")).json()).version).toBe("after");
  } finally { await local.close(); }
  await expect(fetch(local.origin)).rejects.toThrow();
});

test("authored course and reference edits replace cached content without losing the open document", async ({ page }) => {
  const directory = resolve(".cache/live-content-qa", crypto.randomUUID());
  await mkdir(resolve(directory, "scripts"), { recursive: true });
  await mkdir(resolve(directory, "src/content/tracks"), { recursive: true });
  await mkdir(resolve(directory, "src/content/guides"), { recursive: true });
  await mkdir(resolve(directory, "src/content/explanations"), { recursive: true });
  await copyFile("scripts/desktop-live-server.mjs", resolve(directory, "scripts/desktop-live-server.mjs"));
  await copyFile("src/content/loader.ts", resolve(directory, "src/content/loader.ts"));
  await copyFile("src/content/explanations/loader.ts", resolve(directory, "src/content/explanations/loader.ts"));
  await writeFile(resolve(directory, "package.json"), '{"name":"code-atelier","type":"module","private":true}');
  await writeFile(resolve(directory, "vite.config.mjs"), 'export default {optimizeDeps:{noDiscovery:true,include:[]}};');
  await writeFile(resolve(directory, "index.html"), '<meta charset="utf-8"><h1>等待教材</h1><p id="reference"></p><input aria-label="保留草稿"><script type="module" src="/main.js"></script>');
  const ids = ["python", "php", "javascript", "csharp", "three", "c", "cpp", "java", "vb", "r", "sql", "rust"];
  for (const id of ids) await writeFile(resolve(directory, `src/content/tracks/${id}.ts`), id === "python" ? 'import title from "../guides/python"; export default {lessons:[{trackId:"python",title}],projects:[]};' : `export default {lessons:[{trackId:${JSON.stringify(id)},title:"fixture"}],projects:[]};`);
  const source = resolve(directory, "src/content/guides/python.ts");
  await writeFile(source, 'export default "更新前的课程";');
  const referenceSource = resolve(directory, "src/content/explanations/python.ts");
  const referenceCode = (value: string) => `export const pythonProjectGuides={fixture:{overview:${JSON.stringify(value)}}}; export const pythonPracticeGuides={}; export const pythonComparisonGuides={};`;
  await writeFile(referenceSource, referenceCode("更新前的解析"));
  for (const [file, prefix] of [["web", "web"], ["systems", "system"], ["managed-data", "managed"]]) await writeFile(resolve(directory, `src/content/explanations/${file}.ts`), `export const ${prefix}ProjectGuides={}; export const ${prefix}PracticeGuides={}; export const ${prefix}ComparisonGuides={};`);
  await writeFile(resolve(directory, "main.js"), `import {loadCourse,getCachedCourse,subscribeCourseUpdates} from './src/content/loader';
import {loadReferenceGuides,getCachedReferenceGuides,subscribeReferenceUpdates} from './src/content/explanations/loader';
const render=()=>{document.querySelector('h1').textContent=getCachedCourse('python')?.lessons[0].title;};
const reference=()=>{document.querySelector('#reference').textContent=getCachedReferenceGuides('python')?.projects.fixture.overview;};
await Promise.all([loadCourse('python'),loadReferenceGuides('python')]);render();reference();subscribeCourseUpdates(render);subscribeReferenceUpdates(reference);`);
  const local = await startLiveDesktopServer({ directory, port: 5193 });
  try {
    await page.goto(local.origin);
    await expect(page.getByRole("heading")).toHaveText("更新前的课程");
    await expect(page.locator("#reference")).toHaveText("更新前的解析");
    await page.getByLabel("保留草稿").fill("正在学习的代码与输入");
    const marker = await page.evaluate(() => { const value = crypto.randomUUID(); Object.assign(window, { contentMarker: value }); return value; });
    await writeFile(source, 'export default "更新后的参数与代码讲解";');
    await expect(page.getByRole("heading")).toHaveText("更新后的参数与代码讲解");
    await writeFile(referenceSource, referenceCode("更新后的项目逐段解析"));
    await expect(page.locator("#reference")).toHaveText("更新后的项目逐段解析");
    expect(await page.evaluate(() => (window as Window & {contentMarker?: string}).contentMarker)).toBe(marker);
    await expect(page.getByLabel("保留草稿")).toHaveValue("正在学习的代码与输入");
  } finally { await local.close(); }
});
