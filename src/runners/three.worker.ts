import * as THREE from "three";
export {};
const scope = self as unknown as DedicatedWorkerGlobalScope;
let canvas: OffscreenCanvas;
const pointer = new THREE.Vector2(10, 10);
let frame: ((time: number) => void) | null = null;
let size = { width: 640, height: 400 };
const renderers: THREE.WebGLRenderer[] = [];
const cameras: THREE.PerspectiveCamera[] = [];
const scenes: THREE.Scene[] = [];
let stopped = false;
let visible = true, animation = 0, scale = 1;
let origin = 0;
let resetMetrics = false;
let heartbeat: ReturnType<typeof setInterval> | undefined;
let draw: ((time: number) => void) | undefined;
const ratios = new WeakMap<THREE.WebGLRenderer, number>();
const snapshots: string[] = [];
function schedule() { if (visible && !stopped && !animation && draw) animation = scope.requestAnimationFrame(draw); }
function applySize() {
  if (!canvas) return;
  if (!renderers.length) { const w = Math.max(1, Math.round(size.width * scale)), h = Math.max(1, Math.round(size.height * scale)); if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; }
  for (const renderer of renderers) {
    const target = new THREE.Vector2(); renderer.getSize(target);
    if (target.x !== size.width || target.y !== size.height) renderer.setSize(size.width, size.height, false);
  }
  for (const camera of cameras) { const aspect = size.width / size.height; if (camera.aspect !== aspect) { camera.aspect = aspect; camera.updateProjectionMatrix(); } }
}
const runtimeThree = {
  ...THREE,
  Scene: class extends THREE.Scene {
    constructor() {
      super();
      scenes.push(this);
    }
  },
  WebGLRenderer: class extends THREE.WebGLRenderer {
    constructor(options: THREE.WebGLRendererParameters) {
      super(options);
      renderers.push(this);
      const setRatio = this.setPixelRatio.bind(this);
      this.setPixelRatio = (value: number) => { ratios.set(this, value); setRatio(Math.min(2, Math.max(0.5, value)) * scale); };
      this.setPixelRatio(1);
    }
  },
  PerspectiveCamera: class extends THREE.PerspectiveCamera {
    constructor(fov?: number, aspect?: number, near?: number, far?: number) {
      super(fov, aspect, near, far);
      cameras.push(this);
    }
  },
};
scope.onmessage = async (e) => {
  const message = e.data;
  if (message.type === "dispose") {
    stopped = true;
    if (heartbeat) clearInterval(heartbeat);
    if (animation) scope.cancelAnimationFrame(animation);
    frame = null;
    for (const scene of scenes)
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        for (const material of materials) {
          if (!material) continue;
          for (const value of Object.values(material))
            if (value instanceof THREE.Texture) value.dispose();
          material.dispose();
        }
      });
    for (const renderer of renderers) {
      renderer.dispose();
      renderer.forceContextLoss();
    }
    if (canvas && !renderers.length)
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    return;
  }
  if (message.type === "init") {
    scope.postMessage({ type: "ready" });
    return;
  }
  if (message.type === "pointer") {
    pointer.set(message.x, message.y);
    return;
  }
  if (message.type === "visibility") { visible = message.visible; resetMetrics = true; if (!visible && animation) { scope.cancelAnimationFrame(animation); animation = 0; } else schedule(); return; }
  if (message.type === "snapshot") { snapshots.push(message.id); if (!visible && draw) draw(performance.now()); return; }
  if (message.type === "quality") { scale = Math.min(1, Math.max(0.5, Number(message.scale) || 1)); for (const renderer of renderers) renderer.setPixelRatio(ratios.get(renderer) ?? 1); applySize(); return; }
  if (message.type === "resize") {
    size = message;
    applySize();
    return;
  }
  if (message.type !== "run") return;
  canvas = message.canvas;
  size = { width: message.width, height: message.height };
  scale = Math.min(1, Math.max(0.5, message.resolutionScale ?? 1));
  let outputLength = 0;
  const report = (value: unknown) => {
    const text = String(value) + "\n";
    outputLength += text.length;
    if (outputLength > 10000) throw new Error("输出过多。");
    scope.postMessage({ type: "output", text });
  };
  try {
    const run = new Function(
      "THREE",
      "canvas",
      "width",
      "height",
      "pointer",
      "onFrame",
      "report",
      `"use strict";\n${message.code}`,
    );
    run(
      runtimeThree,
      canvas,
      size.width,
      size.height,
      pointer,
      (callback: (time: number) => void) => {
        frame = callback;
      },
      report,
    );
    if (!frame) throw new Error("请通过 onFrame 注册渲染回调。");
    applySize();
    // Window and Worker have different time origins. An absolute timestamp also
    // includes module loading / shader initialization, so a live swap stays in phase.
    origin = Number.isFinite(message.animationStartedAt)
      ? message.animationStartedAt - performance.timeOrigin
      : performance.now();
    // Heartbeats must survive hidden-window rAF suspension.
    heartbeat = setInterval(() => scope.postMessage({ type: "heartbeat" }), 800);
    let lastMetrics = performance.now(), previous = 0;
    let intervals: number[] = [];
    let first = true;
    const render = (time: number) => {
      animation = 0;
      if (stopped) return;
      try {
        if (resetMetrics) { previous = 0; intervals = []; lastMetrics = time; resetMetrics = false; }
        frame?.((time - origin) / 1000);
        if (previous) intervals.push(time - previous);
        previous = time;
        if (time - lastMetrics > 1000 && intervals.length) {
          const ordered = [...intervals].sort((a,b) => a-b);
          scope.postMessage({ type: "metrics", value: { fps: 1000 * intervals.length / intervals.reduce((a,b) => a+b,0), p95: ordered[Math.floor(ordered.length * .95)] } });
          intervals = []; lastMetrics = time;
        }
        for (const id of snapshots.splice(0)) void canvas.convertToBlob({ type: "image/jpeg", quality: .85 }).then((blob) => scope.postMessage({ type: "snapshot", id, blob })).catch(() => scope.postMessage({ type: "snapshot", id, error: "画布截图失败。" }));
        if (first) {
          scope.postMessage({ type: "result" });
          first = false;
        }
        schedule();
      } catch (error) {
        scope.postMessage({
          type: "result",
          error: `渲染错误：${String(error)}`,
        });
        frame = null;
        if (heartbeat) clearInterval(heartbeat);
      }
    };
    draw = render;
    schedule();
  } catch (error) {
    scope.postMessage({ type: "result", error: String(error) });
  }
};
