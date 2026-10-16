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
  if (message.type === "resize") {
    size = message;
    if (canvas) {
      if (!renderers.length) {
        canvas.width = message.width;
        canvas.height = message.height;
      }
      for (const renderer of renderers)
        renderer.setSize(message.width, message.height, false);
      for (const camera of cameras) {
        camera.aspect = message.width / message.height;
        camera.updateProjectionMatrix();
      }
    }
    return;
  }
  if (message.type !== "run") return;
  canvas = message.canvas;
  size = { width: message.width, height: message.height };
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
    const start = performance.now();
    let lastHeartbeat = 0;
    let first = true;
    const render = (time: number) => {
      if (stopped) return;
      try {
        frame?.((time - start) / 1000);
        if (first) {
          scope.postMessage({ type: "result" });
          first = false;
        }
        if (time - lastHeartbeat > 800) {
          scope.postMessage({ type: "heartbeat" });
          lastHeartbeat = time;
        }
        scope.requestAnimationFrame(render);
      } catch (error) {
        scope.postMessage({
          type: "result",
          error: `渲染错误：${String(error)}`,
        });
        frame = null;
      }
    };
    scope.requestAnimationFrame(render);
  } catch (error) {
    scope.postMessage({ type: "result", error: String(error) });
  }
};
