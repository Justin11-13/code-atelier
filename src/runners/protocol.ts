export interface RunResult {
  status: "success" | "error" | "timeout" | "stopped";
  stdout: string;
  stderr: string;
  durationMs: number;
}
export interface RunOptions {
  code: string;
  stdin: string;
  baseURL: string;
  canvas?: OffscreenCanvas;
  width?: number;
  height?: number;
  animationStartedAt?: number;
  resolutionScale?: number;
}
export interface RunnerAdapter {
  run(
    options: RunOptions,
    onOutput?: (text: string) => void,
    onPreviewError?: (error: string) => void,
  ): Promise<RunResult>;
  stop(): void;
  resize?(width: number, height: number): void;
  pointer?(x: number, y: number): void;
}
