import type { RunOptions, RunResult, RunnerAdapter } from "./protocol";
export class WorkerRunner implements RunnerAdapter {
  private worker: Worker | null = null;
  private finish: ((result: RunResult) => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private generation = 0;
  private lastSize = "";
  private latestQuality = 1;
  private latestVisibility = true;
  private snapshots = new Map<string, { done: (value: Blob) => void; fail: (error: Error) => void; timer: ReturnType<typeof setTimeout> }>();
  constructor(private kind: "python" | "javascript" | "three") {}
  stop() {
    this.generation++;
    this.finish?.({
      status: "stopped",
      stdout: "",
      stderr: "已停止执行。",
      durationMs: 0,
    });
    this.cleanup();
  }
  private cleanup() {
    for (const request of this.snapshots.values()) { clearTimeout(request.timer); request.fail(new Error("场景已停止，无法截图。")); }
    this.snapshots.clear();
    this.lastSize = "";
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const worker = this.worker;
    if (worker) {
      if (this.kind === "three") {
        worker.postMessage({ type: "dispose" });
        setTimeout(() => worker.terminate(), 80);
      } else worker.terminate();
    }
    this.worker = null;
    this.finish = null;
  }
  resize(width: number, height: number) {
    width = Math.max(1, Math.round(width)); height = Math.max(1, Math.round(height));
    const size = `${width}x${height}`;
    if (size === this.lastSize) return;
    this.lastSize = size;
    this.worker?.postMessage({ type: "resize", width, height });
  }
  visibility(visible: boolean) { this.latestVisibility = visible; this.worker?.postMessage({ type: "visibility", visible }); }
  quality(scale: number) { this.latestQuality = Math.min(1, Math.max(0.5, scale)); this.worker?.postMessage({ type: "quality", scale: this.latestQuality }); }
  captureFrame(): Promise<Blob> {
    if (!this.worker || this.kind !== "three") return Promise.reject(new Error("请先运行场景再截图。"));
    const id = crypto.randomUUID();
    return new Promise((done, fail) => {
      const timer = setTimeout(() => { this.snapshots.delete(id); fail(new Error("场景截图超时。")); }, 2000);
      this.snapshots.set(id, { done, fail, timer });
      this.worker!.postMessage({ type: "snapshot", id });
    });
  }
  pointer(x: number, y: number) {
    this.worker?.postMessage({ type: "pointer", x, y });
  }
  run(
    options: RunOptions,
    onOutput?: (text: string) => void,
    onPreviewError?: (error: string) => void,
    onMetrics?: (value: { fps: number; p95: number }) => void,
  ): Promise<RunResult> {
    this.stop();
    this.latestQuality = options.resolutionScale ?? 1;
    const generation = this.generation;
    const started = performance.now();
    return new Promise((resolve) => {
      let stdout = "";
      let stderr = "";
      let hasResult = false;
      const done = (result: RunResult) => {
        if (generation !== this.generation || hasResult) return;
        hasResult = true;
        this.finish = null;
        if (this.kind !== "three" || result.status !== "success")
          this.cleanup();
        resolve(result);
      };
      this.finish = resolve;
      const worker =
        this.kind === "python"
          ? new Worker(new URL("./python.worker.ts", import.meta.url), {
              type: "module",
            })
          : this.kind === "three"
            ? new Worker(new URL("./three.worker.ts", import.meta.url), {
                type: "module",
              })
            : new Worker(new URL("./javascript.worker.ts", import.meta.url), {
                type: "module",
              });
      this.worker = worker;
      const timeout = (seconds: number) => {
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          const result = {
            status: "timeout" as const,
            stdout,
            stderr:
              this.kind === "three"
                ? "预览停止响应，已终止。"
                : "执行超时，已终止。可修改代码后重试。",
            durationMs: performance.now() - started,
          };
          if (hasResult) {
            this.cleanup();
            onPreviewError?.(result.stderr);
          } else done(result);
        }, seconds * 1000);
      };
      timeout(60);
      worker.onerror = (e) => {
        if (generation !== this.generation) return;
        if (hasResult) {
          this.cleanup();
          onPreviewError?.(e.message || "场景运行失败。");
          return;
        }
        done({
          status: "error",
          stdout,
          stderr: e.message || "运行环境初始化失败。",
          durationMs: performance.now() - started,
        });
      };
      worker.onmessage = (e) => {
        if (generation !== this.generation) return;
        const message = e.data;
        if (message.type === "metrics") onMetrics?.(message.value);
        if (message.type === "snapshot") {
          const request = this.snapshots.get(message.id);
          if (request) { clearTimeout(request.timer); this.snapshots.delete(message.id); if (message.blob instanceof Blob) request.done(message.blob); else request.fail(new Error(message.error || "场景截图失败。")); }
        }
        if (message.type === "ready") {
          timeout(this.kind === "three" ? 4 : 5);
          worker.postMessage(
            { type: "run", ...options, resolutionScale: this.latestQuality },
            options.canvas ? [options.canvas] : [],
          );
          if (this.kind === "three") worker.postMessage({ type: "visibility", visible: this.latestVisibility });
          // A resize can arrive while the Worker module is still loading.
          // Replay the latest dimensions after run, which initializes its canvas.
          if (this.kind === "three" && this.lastSize) {
            const [width, height] = this.lastSize.split("x").map(Number);
            worker.postMessage({ type: "resize", width, height });
          }
        }
        if (message.type === "heartbeat" && this.kind === "three") timeout(4);
        if (message.type === "output") {
          stdout += String(message.text);
          onOutput?.(stdout);
        }
        if (message.type === "stderr") {
          stderr += String(message.text);
        }
        if (message.type === "result") {
          if (hasResult && message.error) {
            this.cleanup();
            onPreviewError?.(String(message.error));
          } else
            done({
              status: message.error ? "error" : "success",
              stdout,
              stderr: [stderr, message.error ?? ""].filter(Boolean).join("\n"),
              durationMs: performance.now() - started,
            });
        }
      };
      worker.postMessage({ type: "init", baseURL: options.baseURL });
    });
  }
}
