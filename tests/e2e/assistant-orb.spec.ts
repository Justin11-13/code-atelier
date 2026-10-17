import { expect, test, type Page } from "@playwright/test";

async function connection(page: Page) {
  let config={ configured:true,provider:"codex",model:"",providers:[
    {id:"codex",installed:true,version:"test",models:[{id:"test-code",label:"Test Code"}],modelSource:"local-cache"},
    {id:"claude",installed:true,version:"test",models:[{id:"sonnet",label:"Sonnet"},{id:"opus",label:"Opus"},{id:"haiku",label:"Haiku"}],modelSource:"cli-aliases"},
  ]};
  await page.route("**/api/assistant/config",async(route)=>{
    if(route.request().method()==="POST") config={...config,...route.request().postDataJSON()};
    await route.fulfill({json:config});
  });
}

test("the AI orb is in the viewport on a long graphics page, stays fixed on scroll and can be dragged without opening",async({page})=>{
  await connection(page);await page.goto("/lab/graphics");
  const orb=page.getByRole("button",{name:"打开 AI 助教",exact:true});
  await expect(orb).toBeInViewport();
  const before=(await orb.boundingBox())!;
  expect(Math.abs(before.width-before.height)).toBeLessThan(1);
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  await expect.poll(async()=>Math.abs((await orb.boundingBox())!.y-before.y)).toBeLessThan(1);
  await page.mouse.move(before.x+29,before.y+29);await page.mouse.down();await page.mouse.move(before.x-300,before.y-170,{steps:15});await page.mouse.up();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const moved=(await orb.boundingBox())!;expect(moved.x).toBeLessThan(before.x-250);expect(moved.y).toBeLessThan(before.y-140);
  await orb.click();await expect(page.getByRole("dialog",{name:"课内 AI 助教"})).toBeVisible();
  await page.getByRole("button",{name:"关闭助教",exact:true}).click();await expect(orb).toBeFocused();
  await expect.poll(async()=>Math.abs((await orb.boundingBox())!.x-moved.x)).toBeLessThan(1);
  await page.reload();await expect(orb).toBeInViewport();
  await expect.poll(async()=>Math.abs((await orb.boundingBox())!.x-moved.x)).toBeLessThan(1);
  await page.goto("/courses");await expect(orb).toBeInViewport();
  await expect.poll(async()=>Math.abs((await orb.boundingBox())!.x-moved.x)).toBeLessThan(1);
});

test("keyboard moves and resets the AI orb and resizing never strands it offscreen",async({page})=>{
  await connection(page);await page.goto("/courses");const orb=page.getByRole("button",{name:"打开 AI 助教",exact:true});
  await orb.focus();const before=(await orb.boundingBox())!;await page.keyboard.press("ArrowLeft");
  await expect.poll(async()=>Math.round((await orb.boundingBox())!.x)).toBe(Math.round(before.x-20));
  await page.keyboard.press("Shift+ArrowUp");await expect.poll(async()=>Math.round((await orb.boundingBox())!.y)).toBe(Math.round(before.y-50));
  await page.setViewportSize({width:390,height:480});await expect(orb).toBeInViewport();
  const small=(await orb.boundingBox())!;expect(small.x+small.width).toBeLessThanOrEqual(390);expect(small.y+small.height).toBeLessThanOrEqual(480);
  await orb.focus();await page.keyboard.press("Home");await expect.poll(async()=>Math.round((await orb.boundingBox())!.x)).toBe(316);
  await page.keyboard.press("Enter");await expect(page.getByRole("dialog")).toBeVisible();
});

test("touch dragging moves the orb without opening the assistant or scrolling the page",async({browser})=>{
  const context=await browser.newContext({baseURL:"http://127.0.0.1:5174",viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();
  try {
    await connection(page);await page.goto("/lab/graphics");const orb=page.getByRole("button",{name:"打开 AI 助教",exact:true});await expect(orb).toBeInViewport();
    const before=(await orb.boundingBox())!;const session=await context.newCDPSession(page);
    await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:before.x+29,y:before.y+29}]});
    await session.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:100,y:200}]});
    await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await expect.poll(async()=>(await orb.boundingBox())!.y).toBeLessThan(before.y-300);await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await page.evaluate(()=>scrollY)).toBe(0);
    await orb.tap();await expect(page.getByRole("dialog")).toBeVisible();await session.detach();
  } finally {await context.close();}
});

test("model dropdown follows the provider, saves model IDs, and always offers the CLI default",async({page})=>{
  await connection(page);await page.goto("/lab/graphics");await page.getByRole("button",{name:"打开 AI 助教",exact:true}).click();
  await page.getByRole("button",{name:"模型连接设置"}).click();
  const models=page.getByRole("combobox",{name:"模型",exact:true});await expect(models).toBeVisible();await expect(models.locator("option")).toHaveText(["CLI 默认模型","Test Code"]);
  await models.selectOption("test-code");await page.getByRole("button",{name:"保存连接设置"}).click();await expect(page.getByText("Codex CLI · test-code",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"模型连接设置"}).click();await page.getByRole("combobox",{name:"助教 CLI"}).selectOption("claude");await expect(models).toHaveValue("");
  await expect(models.locator("option")).toHaveText(["CLI 默认模型","Sonnet","Opus","Haiku"]);await models.selectOption("sonnet");await page.getByRole("button",{name:"保存连接设置"}).click();
  await expect(page.getByText("Claude Code CLI · sonnet",{exact:true})).toBeVisible();
});
