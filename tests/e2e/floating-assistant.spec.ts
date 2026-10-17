import { expect, test, type Page } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const connection = { configured: true, provider: "codex", model: "", providers: [{ id: "codex", installed: true, version: "test" }, { id: "claude", installed: true, version: "test" }] };
async function mock(page: Page, receive?: (body: Record<string, unknown>) => void) {
  await page.route("**/api/assistant/**", async (route) => {
    if (route.request().url().endsWith("config")) { await route.fulfill({ json: connection }); return; }
    receive?.(route.request().postDataJSON());
    await route.fulfill({ json: { answer: "已结合当前页面分析。", provider: "codex" } });
  });
}
test("floating tutor can be dragged and moved with the keyboard, remembers its position and remains inside resized viewports", async ({ page }) => {
  await mock(page); await page.goto("/learn/python/1");
  await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "课内 AI 助教" });
  await expect(dialog).not.toHaveAttribute("aria-modal", "true");
  const before = (await dialog.boundingBox())!;
  const handle = dialog.getByRole("group", { name: "拖动助教窗口，方向键移动" });
  const bounds = (await handle.boundingBox())!;
  await page.mouse.move(bounds.x + 80, bounds.y + 25); await page.mouse.down(); await page.mouse.move(bounds.x - 280, bounds.y + 5, { steps: 15 }); await page.mouse.up();
  await expect.poll(async () => (await dialog.boundingBox())!.x).toBeLessThan(before.x - 250);
  const moved = (await dialog.boundingBox())!;
  await handle.focus(); await page.keyboard.press("ArrowRight");
  await expect.poll(async () => (await dialog.boundingBox())!.x).toBeCloseTo(moved.x + 20,0);
  await page.reload(); await page.getByRole("button", { name: "打开 AI 助教", exact: true }).click();
  await expect.poll(async () => (await dialog.boundingBox())!.x).toBeCloseTo(moved.x + 20,0);
  await page.setViewportSize({ width: 800, height: 650 });
  await expect.poll(async () => { const value = (await dialog.boundingBox())!; return value.x + value.width <= 800 && value.y + value.height <= 650; }).toBe(true);
  await page.keyboard.press("Escape"); await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("button", { name: "打开 AI 助教" })).toBeFocused();
});
test("page assistant reads the current route automatically without including private input values or hidden solutions", async ({ page }) => {
  let sent: Record<string, unknown> | undefined;
  await mock(page, (body) => { sent = body; }); await page.goto("/tracks/python");
  await page.locator("main").evaluate((main) => { const input=document.createElement("textarea"); input.setAttribute("aria-label","课程笔记"); input.value="PRIVATE_NOTE_VALUE"; main.appendChild(input); const hidden=document.createElement("div"); hidden.hidden=true; hidden.textContent="HIDDEN_REFERENCE"; main.appendChild(hidden); });
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  await page.getByRole("textbox", { name: "向 AI 助教提问" }).fill("帮我理解这条路线的学习顺序。");
  await page.getByRole("button", { name: "发送问题", exact: true }).click();
  await expect.poll(() => Boolean(sent)).toBe(true);
  const context = sent!.context as Record<string, unknown>;
  expect(context.pagePath).toBe("/tracks/python"); expect(context.page).toContain("Python");
  expect(JSON.stringify(context)).not.toMatch(/PRIVATE_NOTE_VALUE|HIDDEN_REFERENCE/);
  expect(context.screenshot).toBeUndefined();
});
test("browser screenshot preview contains the real WebGL scene and automatic sending attaches a fresh image", async ({ page }) => {
  let sent: Record<string, unknown> | undefined;
  await mock(page, (body) => { sent=body; }); await page.goto("/lab/graphics?engine=webgl");
  await page.getByRole("button", { name: "运行场景", exact: true }).click();
  await expect(page.getByRole("region", { name: "实时图形预览", exact: true })).toHaveAttribute("data-phase","running");
  await page.getByRole("button", { name: "打开 AI 助教" }).click();
  await page.getByRole("button", { name: "截图预览", exact: true }).click();
  await expect(page.getByRole("dialog",{name:"课内 AI 助教"})).toBeVisible();
  await page.getByText(/^查看页面截图 ·/).click();
  const preview=page.getByRole("img", { name: "当前 App 页面截图预览" });
  await expect(preview).toHaveAttribute("src", /^data:image\/jpeg;base64,/, { timeout: 20000 });
  const source=(await preview.getAttribute("src"))!;
  await writeFile("test-results/assistant-page-capture.jpg",Buffer.from(source.split(",")[1],"base64"));
  const blue=await page.evaluate(async (source) => { const image=new Image(); image.src=source; await image.decode(); const canvas=document.createElement("canvas"); canvas.width=image.width; canvas.height=image.height; const context=canvas.getContext("2d")!; context.drawImage(image,0,0); const data=context.getImageData(0,0,canvas.width,canvas.height).data; let count=0; for(let index=0;index<data.length;index+=4) if(data[index+2]>data[index]+25 && data[index+2]>100)count++; return count; },source);
  expect(blue).toBeGreaterThan(1000); expect(sent).toBeUndefined();
  await page.getByLabel("发送时自动截图", { exact: true }).check();
  await page.getByRole("textbox", { name: "向 AI 助教提问" }).fill("为什么这个三角形会变色？");
  const requestedAt=Date.now();
  // Capture is assembled before sending. Wait for the actual browser request;
  // software WebGL can take longer when other real-runtime checks run alongside it.
  const sending=page.waitForRequest((request)=>request.method()==="POST" && new URL(request.url()).pathname==="/api/assistant/chat",{timeout:45000});
  await page.getByRole("button", { name: "发送问题", exact: true }).click();
  const request=await sending;
  const image=(request.postDataJSON().context as Record<string, unknown>).screenshot as Record<string,unknown>;
  expect(image.dataUrl).toMatch(/^data:image\/jpeg;base64,/); expect(image.width).toBeLessThanOrEqual(1440);
  expect(Date.parse(String(image.capturedAt))).toBeGreaterThanOrEqual(requestedAt);
  await expect(page.getByText("已结合当前页面分析。",{exact:true})).toBeVisible();
  await expect(page.getByRole("dialog")).toBeVisible();
});
test("library notes remain visible to the learner but are excluded from automatic page context", async ({page}) => {
  let sent:Record<string,unknown>|undefined;
  await mock(page,(body)=>{sent=body;}); await page.goto("/learn/python/1");
  await page.getByRole("textbox",{name:"课程笔记",exact:true}).fill("PRIVATE_LIBRARY_NOTE_9427");
  await expect(page.getByText(/已保存在本机 · 25 字/)).toBeVisible();
  await page.getByRole("button",{name:"更多导航",exact:true}).click();
  await page.getByRole("dialog",{name:"更多导航",exact:true}).getByRole("link",{name:"我的收藏与笔记",exact:true}).click();
  await expect(page.getByText("PRIVATE_LIBRARY_NOTE_9427",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"打开 AI 助教"}).click();
  await page.getByRole("textbox",{name:"向 AI 助教提问"}).fill("我可以怎样整理学习记录？");
  await page.getByRole("button",{name:"发送问题",exact:true}).click();
  await expect.poll(()=>Boolean(sent)).toBe(true);
  expect(JSON.stringify(sent!.context)).not.toContain("PRIVATE_LIBRARY_NOTE_9427");
});
test("failed backend connections offer a working reconnect button in the web app", async ({ page }) => {
  let failed=true;
  await page.route("**/api/assistant/config",async(route)=>{ if(failed) await route.abort(); else await route.fulfill({json:connection}); });
  await page.goto("/courses"); await page.getByRole("button", { name: "打开 AI 助教" }).click();
  await expect(page.getByRole("button", { name: "重新连接", exact: true })).toBeVisible();
  failed=false; await page.getByRole("button", { name: "重新连接", exact: true }).click();
  await page.getByRole("textbox", { name: "向 AI 助教提问" }).fill("继续学习");
  await expect(page.getByRole("button", { name: "发送问题", exact: true })).toBeEnabled();
});
test("Enter cannot submit while a screenshot preview is being generated", async ({page}) => {
  let requests=0;
  await mock(page,()=>{requests++;});
  let release!:()=>void;
  const held=new Promise<void>((done)=>{release=done;});
  await page.route(/html-to-image.*\.js/,async(route)=>{await held;await route.continue();});
  await page.goto("/courses");
  await page.getByRole("button",{name:"打开 AI 助教"}).click();
  await page.getByRole("textbox",{name:"向 AI 助教提问"}).fill("截图后解释这个页面");
  await page.getByRole("button",{name:"截图预览",exact:true}).click();
  await expect(page.getByRole("button",{name:"正在截图…",exact:true})).toBeDisabled();
  await page.getByRole("textbox",{name:"向 AI 助教提问"}).press("Enter");
  expect(requests).toBe(0);
  release();
  await expect(page.getByText(/^查看页面截图 ·/)).toBeVisible({timeout:20000});
  expect(requests).toBe(0);
});
test("overlapping native capture requests are serialized and restore the assistant visibility", async ({page}) => {
  await page.goto("/courses");
  const result=await page.evaluate(async()=>{
    const target=document.createElement("div");target.setAttribute("data-assistant-root","");document.body.appendChild(target);
    let active=0,maximum=0;const hidden:boolean[]=[];
    const previous=window.atelierDesktop;
    window.atelierDesktop={restartBackend:async()=>({ready:true,origin:location.origin}),capturePage:async()=>{
      active++;maximum=Math.max(maximum,active);hidden.push(getComputedStyle(target).visibility==="hidden");
      await new Promise((done)=>setTimeout(done,30));active--;
      return {dataUrl:"data:image/jpeg;base64,/9j/",width:1,height:1,capturedAt:new Date().toISOString()};
    }};
    try {
      const modulePath="/src/assistant/screenshot.ts";
      const {capturePageScreenshot}=await import(/* @vite-ignore */ modulePath);
      await Promise.all([capturePageScreenshot(),capturePageScreenshot()]);
      return {maximum,hidden,visibility:target.style.visibility};
    } finally {window.atelierDesktop=previous;target.remove();}
  });
  expect(result).toEqual({maximum:1,hidden:[true,true],visibility:""});
});
