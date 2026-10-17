import type { PageScreenshot } from "../desktop";
import { captureScene } from "./scene-capture";
const dataURL = (blob: Blob) => new Promise<string>((done, fail) => { const reader = new FileReader(); reader.onload = () => done(String(reader.result)); reader.onerror = () => fail(new Error("读取画布截图失败。")); reader.readAsDataURL(blob); });
let captureQueue: Promise<void> = Promise.resolve();
/** Capture only this app's viewport. Serialize even cancelled / retried captures
 * so temporary visibility and canvas overrides never overlap. */
export function capturePageScreenshot(): Promise<PageScreenshot> {
  const capture = captureQueue.then(captureViewport);
  captureQueue = capture.then(() => undefined, () => undefined);
  return capture;
}
async function captureViewport(): Promise<PageScreenshot> {
  const nodes = [...document.querySelectorAll<HTMLElement>('[data-assistant-root],[data-assistant-private],input[type="password"],textarea[aria-label="课程笔记"]')];
  const previous = nodes.map((node) => node.style.visibility);
  const restore: (() => void)[] = [];
  try {
    if (window.atelierDesktop) {
      nodes.forEach((node) => { node.style.visibility = "hidden"; });
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      return await window.atelierDesktop.capturePage();
    }
    // The browser capture filters its clone; keep the live assistant visible so
    // the learner sees progress and can cancel a pending question.
    const canvases = [...document.querySelectorAll<HTMLCanvasElement>("main canvas")];
    await Promise.all(canvases.filter((canvas) => getComputedStyle(canvas).opacity !== "0").map(async (canvas) => {
      const blob = await captureScene(canvas);
      if (!blob) return;
      const source = await dataURL(blob);
      const old = Object.getOwnPropertyDescriptor(canvas,"toDataURL");
      Object.defineProperty(canvas,"toDataURL",{ configurable: true, value: () => source });
      restore.push(() => { if (old) Object.defineProperty(canvas,"toDataURL",old); else Reflect.deleteProperty(canvas,"toDataURL"); });
    }));
    const { toCanvas } = await import("html-to-image");
    const scale = Math.min(1, 1440 / innerWidth, 1000 / innerHeight);
    const image = await toCanvas(document.body, {
      width: innerWidth, height: innerHeight, pixelRatio: scale, skipFonts: true,
      backgroundColor: getComputedStyle(document.documentElement).backgroundColor,
      style: { position: "relative", top: `${-scrollY}px`, left: `${-scrollX}px`, margin: "0" },
      filter: (element) => !(element instanceof Element) || !element.matches('[data-assistant-root],[data-assistant-private],iframe,input[type="password"],textarea[aria-label="课程笔记"]'),
    });
    return { dataUrl: image.toDataURL("image/jpeg",.82), width: image.width, height: image.height, capturedAt: new Date().toISOString() };
  } finally { restore.forEach((reset) => reset()); nodes.forEach((node,index) => { node.style.visibility = previous[index]; }); }
}
