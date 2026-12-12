import { useLanguage } from "../language";
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import { Expand, Radio, Play, Square } from "lucide-react";
import { WorkerRunner } from "../runners/adapter";
import type { RunResult } from "../runners/protocol";
import { registerSceneCapture } from "../assistant/scene-capture";
import styles from "../styles/ScenePreview.module.css";
export interface ScenePreviewHandle {
  run: () => void;
  stop: () => void;
}
export interface SceneState {
  code: string;
  running: boolean;
  initializing: boolean;
  output: string;
  result: RunResult | null;
}
type Scene = {
  runner: WorkerRunner;
  canvas: HTMLCanvasElement;
  dispose: () => void;
  code: string;
};
export function ScenePreview({
  code,
  ref,
  onState,
  label = "Three.js 场景",
}: {
  code: string;
  ref?: Ref<ScenePreviewHandle>;
  onState?: (state: SceneState) => void;
  label?: string;
}) {
  const { tr } = useLanguage();
  const [automatic, setAutomatic] = useState(false);
  const [phase, setPhase] = useState("ready");
  const [error, setError] = useState("");
  const [quality, setQuality] = useState(1);
  const metrics = useRef<HTMLOutputElement>(null);
  const timeline = useRef(0);
  const host = useRef<HTMLDivElement>(null);
  const active = useRef<Scene | null>(null);
  const pending = useRef<Scene | null>(null);
  const generation = useRef(0);
  const supported = useRef<boolean | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callback = useRef(onState);
  useEffect(() => {
    callback.current = onState;
  }, [onState]);
  const notify = (state: SceneState) => callback.current?.(state);
  function dispose(scene: Scene | null) {
    scene?.runner.stop();
    scene?.dispose();
  }
  function cancelTimer() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }
  function stop() {
    cancelTimer();
    generation.current++;
    dispose(pending.current);
    pending.current = null;
    dispose(active.current);
    active.current = null;
    setAutomatic(false);
    setPhase("stopped");
    setError("");
    notify({
      code,
      running: false,
      initializing: false,
      output: "",
      result: null,
    });
  }
  async function run(automaticRun = false) {
    cancelTimer();
    const token = ++generation.current;
    dispose(pending.current);
    pending.current = null;
    if (!host.current) return;
    if (supported.current === null) {
      const gl =
        typeof OffscreenCanvas !== "undefined" &&
        "transferControlToOffscreen" in HTMLCanvasElement.prototype
          ? document.createElement("canvas").getContext("webgl2")
          : null;
      supported.current = Boolean(gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    }
    if (!supported.current) {
      setPhase("unsupported");
      const message =
        "当前设备未提供 WebGL 2 或 OffscreenCanvas。可继续学习并下载源码，在支持的设备运行。";
      setError(message);
      notify({
        code,
        running: false,
        initializing: false,
        output: "",
        result: { status: "error", stdout: "", stderr: message, durationMs: 0 },
      });
      return;
    }
    setError("");
    setPhase("initializing");
    notify({
      code,
      running: true,
      initializing: true,
      output: "",
      result: null,
    });
    const surface = host.current;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", label);
    canvas.className = styles.pending;
    const size = () => ({
      width: Math.max(1, surface.clientWidth),
      height: Math.max(1, surface.clientHeight),
    });
    const initial = size();
    if (!automaticRun || !timeline.current) timeline.current = performance.timeOrigin + performance.now();
    canvas.width = initial.width;
    canvas.height = initial.height;
    surface.appendChild(canvas);
    const runner = new WorkerRunner("three");
    const observer = new ResizeObserver(() => {
      const value = size();
      runner.resize(value.width, value.height);
    });
    observer.observe(surface);
    let pointerFrame = 0;
    let latestPointer = { x: 10, y: 10 };
    canvas.onpointermove = (event) => {
      const rect = canvas.getBoundingClientRect();
      latestPointer = { x: ((event.clientX - rect.left) / rect.width) * 2 - 1, y: 1 - ((event.clientY - rect.top) / rect.height) * 2 };
      if (!pointerFrame) pointerFrame = requestAnimationFrame(() => { pointerFrame = 0; runner.pointer(latestPointer.x, latestPointer.y); });
    };
    canvas.onpointerleave = () => { if (pointerFrame) cancelAnimationFrame(pointerFrame); pointerFrame = 0; runner.pointer(10, 10); };
    const unregister = registerSceneCapture(canvas, () => runner.captureFrame());
    const visibility = () => runner.visibility(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", visibility);
    const scene: Scene = {
      runner,
      canvas,
      code,
      dispose: () => {
        observer.disconnect();
        unregister();
        if (pointerFrame) cancelAnimationFrame(pointerFrame);
        document.removeEventListener("visibilitychange", visibility);
        canvas.remove();
      },
    };
    pending.current = scene;
    let output = "";
    try {
      const result = await runner.run(
        {
          code,
          stdin: "",
          baseURL: new URL(import.meta.env.BASE_URL, location.origin).href,
          canvas: canvas.transferControlToOffscreen(),
          ...initial,
          animationStartedAt: timeline.current,
          resolutionScale: quality,
        },
        (text) => {
          output = text;
          if (token === generation.current)
            notify({
              code,
              running: true,
              initializing: pending.current === scene,
              output,
              result: null,
            });
        },
        (message) => {
          if (active.current !== scene) return;
          dispose(scene);
          active.current = null;
          if (token !== generation.current) return;
          setPhase("error");
          setError(message);
          notify({
            code,
            running: false,
            initializing: false,
            output,
            result: {
              status: "error",
              stderr: message,
              stdout: output,
              durationMs: 0,
            },
          });
        },
        (value) => { if (active.current === scene && metrics.current) metrics.current.textContent = `${Math.round(value.fps)} FPS · P95 ${value.p95.toFixed(1)} ms`; },
      );
      if (token !== generation.current) return;
      pending.current = null;
      if (result.status === "success") {
        dispose(active.current);
        active.current = scene;
        canvas.className = "";
        setPhase("running");
      } else {
        dispose(scene);
        setPhase("error");
        setError(result.stderr);
      }
      notify({
        code,
        running: !!active.current,
        initializing: false,
        output,
        result,
      });
    } catch (failure) {
      dispose(scene);
      if (token !== generation.current) return;
      pending.current = null;
      setPhase("error");
      setError(String(failure));
      notify({
        code,
        running: !!active.current,
        initializing: false,
        output,
        result: {
          status: "error",
          stderr: String(failure),
          stdout: output,
          durationMs: 0,
        },
      });
    }
  }
  const runLatest = useEffectEvent(run);
  useEffect(() => {
    if (!automatic) return;
    timer.current = setTimeout(() => {
      void runLatest(true);
    }, 800);
    return cancelTimer;
  }, [automatic, code]);
  useEffect(() => { active.current?.runner.quality(quality); pending.current?.runner.quality(quality); }, [quality]);
  useEffect(
    () => () => {
      generation.current++;
      cancelTimer();
      dispose(pending.current);
      dispose(active.current);
    },
    [],
  );
  useImperativeHandle(ref, () => ({
    run: () => {
      void run();
    },
    stop,
  }));
  const activeScene =
    phase === "running" || phase === "initializing" || phase === "error";
  return (
    <section
      className={styles.preview}
      aria-label={tr("实时图形预览")}
      data-phase={phase}
    >
      <div className={styles.toolbar}>
        <span>
          <Radio size={15} />
          {tr("实时画布")}
        </span>
        <div>
          <select aria-label={tr("渲染画质")} value={quality} onChange={(event) => setQuality(Number(event.target.value))}><option value={1}>{tr("清晰")}</option><option value={0.75}>{tr("流畅")}</option></select>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              role="switch"
              aria-label={tr("实时预览")}
              checked={automatic}
              onChange={(event) => setAutomatic(event.target.checked)}
            />
            <span />
            {tr("实时预览")}
          </label>
          <button
            className="iconButton"
            aria-label={tr("重新渲染场景")}
            title={tr("重新渲染场景")}
            onClick={() => {
              void run();
            }}
          >
            <Play size={15} />
          </button>
          <button
            className="iconButton"
            aria-label={tr("停止场景与实时预览")}
            title={tr("停止场景与实时预览")}
            disabled={!activeScene && !automatic}
            onClick={stop}
          >
            <Square size={14} />
          </button>
          <button
            className="iconButton"
            aria-label={tr("全屏预览")}
            title={tr("全屏预览")}
            onClick={() => {
              void host.current?.parentElement
                ?.requestFullscreen()
                .catch(() => setError("全屏未获允许，可放大应用窗口查看。"));
            }}
          >
            <Expand size={15} />
          </button>
        </div>
      </div>
      <output className={styles.metrics} ref={metrics} aria-label={tr("渲染流畅度")} aria-live="off" hidden={phase !== "running"}>{tr("正在测量帧时间…")}</output>
      <p className={styles.caption} role="status">
        {automatic
          ? tr("编辑后停顿 0.8 秒自动更新 · 错误时保留上个正常场景")
          : tr("手动运行，或开启实时预览边写边看")}
        {phase === "initializing"
          ? tr("· 正在更新…")
          : phase === "running"
            ? tr("· 渲染中")
            : phase === "stopped"
              ? tr("· 已停止")
              : ""}
      </p>
      <div className={styles.canvas} ref={host}>
        {["ready", "stopped", "unsupported"].includes(phase) && (
          <div className={styles.placeholder}>
            <Radio size={26} />
            <strong>
              {phase === "stopped" ? tr("画布已暂停") : tr("让代码变成画面")}
            </strong>
            <span>{tr("Three.js / WebGL 2 · 独立 Worker")}</span>
          </div>
        )}
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {tr(error)}
        </p>
      )}
    </section>
  );
}
