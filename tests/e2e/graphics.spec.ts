import { expect, test, type Page } from "@playwright/test";
import { graphicsExamples } from "../../src/content/graphics";
test("live edits preserve animation time, quality changes reuse the worker, and hidden tabs do not falsely time out", async ({page}) => {
  await page.addInitScript(() => { const Original=window.Worker; (window as unknown as {sceneWorkers:number}).sceneWorkers=0; window.Worker=class extends Original { constructor(url:string|URL,options?:WorkerOptions) {super(url,options);if(String(url).includes("three.worker"))(window as unknown as {sceneWorkers:number}).sceneWorkers++;} }; });
  await page.goto("/lab/graphics"); const input=await editor(page);
  const source=`const waitUntil=performance.now()+350;while(performance.now()<waitUntil){};const register=onFrame;onFrame=(callback)=>{let first=true;register((time)=>{if(first){report('START '+time);report('EPOCH '+(performance.timeOrigin+performance.now()-time*1000));first=false;}callback(time);});};\n`+graphicsExamples.three;
  await input.fill(source); await page.getByRole("switch",{name:"实时预览",exact:true}).check();
  const preview=page.getByRole("region",{name:"实时图形预览",exact:true}); await expect(preview).toHaveAttribute("data-phase","running");
  await expect(page.getByLabel("渲染流畅度",{exact:true})).toContainText("FPS");
  const workers=await page.evaluate(() => (window as unknown as {sceneWorkers:number}).sceneWorkers);
  const epoch=Number((await page.getByRole("log",{name:"图形运行输出"}).textContent())?.split("EPOCH ")[1]?.split("\n")[0]);
  const canvas=page.getByLabel("Three.js 场景",{exact:true}); const width=await canvas.evaluate((node:HTMLCanvasElement)=>node.width);
  await page.getByLabel("渲染画质",{exact:true}).selectOption("0.75");
  await expect.poll(()=>canvas.evaluate((node:HTMLCanvasElement)=>node.width)).toBeLessThan(width);
  expect(await page.evaluate(() => (window as unknown as {sceneWorkers:number}).sceneWorkers)).toBe(workers);
  await input.fill(source.replace("#85c1ff","#ee84c0"));
  await expect.poll(async()=>{const output=await page.getByRole("log",{name:"图形运行输出"}).textContent();return Number(output?.split("START ")[1]?.split("\n")[0]??0);}).toBeGreaterThan(1);
  const updatedEpoch=Number((await page.getByRole("log",{name:"图形运行输出"}).textContent())?.split("EPOCH ")[1]?.split("\n")[0]);
  expect(Math.abs(updatedEpoch-epoch)).toBeLessThan(120);
  await page.evaluate(()=>{Object.defineProperty(document,"visibilityState",{value:"hidden",configurable:true});document.dispatchEvent(new Event("visibilitychange"));});
  await page.waitForTimeout(4500);
  await expect(preview).toHaveAttribute("data-phase","running");
  await page.evaluate(()=>{Object.defineProperty(document,"visibilityState",{value:"visible",configurable:true});document.dispatchEvent(new Event("visibilitychange"));});
  await expect(page.getByLabel("渲染流畅度",{exact:true})).toContainText("FPS");
});
async function editor(page: Page) {
  await expect(page.locator(".editorMode")).toBeVisible();
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  return page.getByRole("textbox", { name: "图形代码编辑器", exact: true });
}
test("resize and quality changes received before the graphics worker is ready are applied to its first scene", async ({page}) => {
  await page.goto("/lab/graphics");
  const result=await page.evaluate(async()=>{
    const adapterPath="/src/runners/adapter.ts";
    const {WorkerRunner}=await import(/* @vite-ignore */ adapterPath);
    const canvas=document.createElement("canvas"); document.querySelector("main")!.appendChild(canvas);
    const runner=new WorkerRunner("three");
    try {
      const running=runner.run({code:"const gl=canvas.getContext('webgl2');let first=true;onFrame(()=>{gl.clear(gl.COLOR_BUFFER_BIT);if(first){report(canvas.width+'x'+canvas.height);first=false;}});",stdin:"",baseURL:location.origin+"/",width:640,height:400,canvas:canvas.transferControlToOffscreen()});
      runner.resize(333,222);
      runner.quality(0.75);
      return await running;
    } finally {runner.stop();canvas.remove();}
  });
  expect(result.status).toBe("success"); expect(result.stdout.trim()).toBe("250x167");
});
test("Three.js live edits swap only successful scenes, retain the previous canvas on errors, stop and restart", async ({
  page,
}) => {
  await page.goto("/lab/graphics");
  const input = await editor(page);
  const preview = page.getByRole("region", {
    name: "实时图形预览",
    exact: true,
  });
  const toggle = page.getByRole("switch", { name: "实时预览", exact: true });
  await toggle.check();
  await expect(preview).toHaveAttribute("data-phase", "running");
  await expect(page.getByRole("log", { name: "图形运行输出" })).toContainText(
    "Three.js ready",
  );
  const canvas = page.getByLabel("Three.js 场景", { exact: true });
  const original = await canvas.elementHandle();
  await input.fill('throw new Error("scene edit failed");');
  await expect(preview.getByRole("alert")).toContainText("scene edit failed");
  expect(await original?.evaluate((element) => element.isConnected)).toBe(true);
  await expect(canvas).toHaveCount(1);
  await input.fill(
    graphicsExamples.three
      .replace("#85c1ff", "#ee84c0")
      .replace("Three.js ready", "Pink scene ready"),
  );
  await expect(preview).toHaveAttribute("data-phase", "running");
  await expect(page.getByRole("log", { name: "图形运行输出" })).toContainText(
    "Pink scene ready",
  );
  expect(await original?.evaluate((element) => element.isConnected)).toBe(
    false,
  );
  await expect(canvas).toHaveCount(1);
  await page
    .getByRole("button", { name: "停止场景与实时预览", exact: true })
    .click();
  await expect(toggle).not.toBeChecked();
  await expect(canvas).toHaveCount(0);
  await input.fill(graphicsExamples.three);
  await expect(preview).toHaveAttribute("data-phase", "stopped");
  await page.getByRole("button", { name: "运行场景", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "running");
  await page.screenshot({
    path: "test-results/graphics-three-dark.png",
    animations: "disabled",
  });
});
test("native WebGL compiles GLSL, resizes its drawing buffer, reports errors, and saves separate engine drafts", async ({
  page,
}) => {
  await page.goto("/lab/graphics?engine=webgl");
  const input = await editor(page);
  await page.getByRole("switch", { name: "实时预览", exact: true }).check();
  const preview = page.getByRole("region", {
    name: "实时图形预览",
    exact: true,
  });
  await expect(preview).toHaveAttribute("data-phase", "running");
  await expect(page.getByRole("log", { name: "图形运行输出" })).toContainText(
    "WebGL 2 ready",
  );
  await page.screenshot({
    path: "test-results/graphics-webgl-light.png",
    animations: "disabled",
  });
  const canvas = page.getByLabel("WebGL 2 场景", { exact: true });
  const width = await canvas.evaluate(
    (element: HTMLCanvasElement) => element.width,
  );
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect
    .poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.width))
    .not.toBe(width);
  await input.fill(
    graphicsExamples.webgl.replace(
      "vec4(mix(ice, pink, mixAmount), 1.0)",
      "invalid GLSL expression",
    ),
  );
  await expect(preview.getByRole("alert")).toContainText("ERROR");
  await expect(canvas).toHaveCount(1);
  await page.getByRole("button", { name: "Three.js 场景与材质" }).click();
  await expect(await editor(page)).toHaveValue(graphicsExamples.three);
  await page.getByRole("button", { name: "WebGL 2 GLSL 与管线" }).click();
  await expect(await editor(page)).toHaveValue(/invalid GLSL expression/);
  await page.reload();
  await expect(await editor(page)).toHaveValue(/invalid GLSL expression/);
});
test("Three.js lessons expose the same live preview and cancelling a pending edit prevents late scene replacement", async ({
  page,
}) => {
  await page.goto("/learn/three/9");
  await page.getByRole("switch", { name: "实时预览", exact: true }).check();
  const preview = page.getByRole("region", {
    name: "实时图形预览",
    exact: true,
  });
  await expect(preview).toHaveAttribute("data-phase", "running");
  await page.getByRole("button", { name: "纯文本模式", exact: true }).click();
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill("while(true) {}");
  await expect(preview).toHaveAttribute("data-phase", "initializing");
  await page.getByRole("button", { name: "停止", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "stopped");
  await expect(
    page.getByRole("switch", { name: "实时预览", exact: true }),
  ).not.toBeChecked();
  await page
    .getByRole("textbox", { name: "代码编辑器", exact: true })
    .fill(graphicsExamples.three);
  await page.getByRole("button", { name: "运行代码", exact: true }).click();
  await expect(preview).toHaveAttribute("data-phase", "running");
});
for (const width of [320, 768, 1440])
  test(`graphics lab fits ${width}px in both themes`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/lab/graphics");
    await expect(page.locator(".editorMode")).toBeVisible();
    for (const theme of ["light", "dark"]) {
      if (theme === "dark")
        await page
          .getByRole("button", { name: "切换深色主题", exact: true })
          .click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await expect(
        page.getByRole("switch", { name: "实时预览", exact: true }),
      ).toBeVisible();
    }
  });
