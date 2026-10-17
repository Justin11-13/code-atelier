import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createAssistantMiddleware } from "../server/assistant";

// Exercise the real gateway and each installed CLI with an image created by this check.
// No course, notes, desktop, or user files are captured.
const workspace = resolve(".cache/assistant-vision-checks");
await mkdir(workspace, { recursive: true });
const gateway = createAssistantMiddleware({ cwd: workspace });
const server = createServer((request, response) => gateway(request, response, () => { response.writeHead(404).end(); }));
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const address = server.address();
if (!address || typeof address === "string") throw new Error("Missing QA server address");
const origin = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 240 } });
  await page.setContent('<body style="margin:0;background:#141414"><canvas width="480" height="240"></canvas></body>');
  await page.evaluate(() => {
    const context = document.querySelector("canvas")!.getContext("2d")!;
    context.fillStyle = "#78bfff"; context.beginPath(); context.moveTo(70, 160); context.lineTo(130, 55); context.lineTo(190, 160); context.closePath(); context.fill();
    context.fillStyle = "#ffffff"; context.font = "bold 68px sans-serif"; context.fillText("42", 280, 140);
  });
  const png = await page.screenshot({ type: "png" });
  const screenshot = { dataUrl: "data:image/png;base64," + png.toString("base64"), width: 480, height: 240, capturedAt: new Date().toISOString() };
  const config = await (await fetch(origin + "/api/assistant/config")).json() as { providers: { id: string; installed: boolean }[] };
  const post = (path: string, body: unknown) => fetch(origin + path, { method: "POST", headers: { "Content-Type": "application/json", Origin: origin }, body: JSON.stringify(body), signal: AbortSignal.timeout(125000) });
  for (const provider of ["codex", "claude"]) {
    if (!config.providers.some((item) => item.id === provider && item.installed)) { console.log(`${provider}: UNVERIFIED — CLI not found`); process.exitCode = 1; continue; }
    const selected = await post("/api/assistant/config", { provider, model: "" });
    if (!selected.ok) throw new Error(`Could not select ${provider}`);
    const response = await post("/api/assistant/chat", { context: { lesson: "独立图片接口验证", explanation: "这是一张由测试生成的图。", exercise: "读取附图", screenshot }, messages: [{ role: "user", content: "只描述附图中的几何形状、颜色和数字，用一句中文回答。不要猜测，不要调用工具。" }] });
    const result = await response.json() as { answer?: string; error?: string };
    if (response.ok && /42/.test(result.answer ?? "") && /三角|triangle/i.test(result.answer ?? "")) console.log(`${provider}: PASS — real image response: ${result.answer}`);
    else { console.log(`${provider}: FAILED — ${result.error ?? result.answer ?? response.status}`); process.exitCode = 1; }
  }
} finally {
  await browser.close();
  await new Promise<void>((done) => { server.close(() => done()); server.closeAllConnections(); });
}
