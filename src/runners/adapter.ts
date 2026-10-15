import type { RunOptions, RunResult, RunnerAdapter } from "./protocol";
export class WorkerRunner implements RunnerAdapter {
  private worker: Worker | null = null;
  private finish: ((result: RunResult) => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private generation = 0;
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
    this.worker?.postMessage({ type: "resize", width, height });
  }
  pointer(x: number, y: number) {
    this.worker?.postMessage({ type: "pointer", x, y });
  }
  run(
    options: RunOptions,
    onOutput?: (text: string) => void,
    onPreviewError?: (error: string) => void,
  ): Promise<RunResult> {
    this.stop();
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
        if (message.type === "ready") {
          timeout(this.kind === "three" ? 4 : 5);
          worker.postMessage(
            { type: "run", ...options },
            options.canvas ? [options.canvas] : [],
          );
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
