import {
  lazy,
  Suspense,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import { Link } from "react-router-dom";
import {
  Play,
  Square,
  RotateCcw,
  Download,
  CheckCircle2,
  AlertCircle,
  Copy,
  FileCode2,
  Terminal,
  LoaderCircle,
  ChevronDown,
  CornerDownLeft,
  Undo2,
  ArrowRight,
} from "lucide-react";
import type { LearningTrack, Lesson } from "../content/types";
import { WorkerRunner } from "../runners/adapter";
import type { RunResult } from "../runners/protocol";
import { matchesOutput } from "../store/data";
import { useStore } from "../store/Store";
import { download } from "./common";
import styles from "../styles/Playground.module.css";
const Editor = lazy(() => import("./Editor"));
export interface PlaygroundHandle {
  startExercise: () => void;
  getContext: () => {
    code: string;
    stdin: string;
    output: string;
    error: string;
    mode: string;
    execution: string;
  };
}
export function Playground({
  lesson,
  track,
  theme,
  view = "code",
  ref,
  onAsk,
}: {
  lesson: Lesson;
  track: LearningTrack;
  theme: string;
  view?: "code" | "result";
  ref?: Ref<PlaygroundHandle>;
  onAsk?: () => void;
}) {
  const store = useStore();
  const record = store.data.lessons[lesson.id];
  const [exercise, setExercise] = useState(record?.mode === "exercise");
  const [stdin, setStdin] = useState(
    record?.mode === "exercise" ? lesson.exercise.stdin : lesson.stdin,
  );
  const [inputOpen, setInputOpen] = useState(Boolean(stdin.trim()));
  const [running, setRunning] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [output, setOutput] = useState("");
  const [result, setResult] = useState<RunResult | null>(null);
  const [notice, setNotice] = useState("");
  const [restoreBackup, setRestoreBackup] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const host = useRef<HTMLElement>(null);
  const runner = useRef<WorkerRunner | null>(null);
  const canvasHost = useRef<HTMLDivElement>(null);
  const iframeHost = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const lastRun = useRef<{ code: string; stdin: string } | null>(null);
  const disposeDOM = useRef<(() => void) | null>(null);
  const code = record?.draft ?? lesson.code;
  const saveDraft = (draft: string) =>
    store.lesson(lesson.id, {
      draft,
      [exercise ? "exerciseDraft" : "exampleDraft"]: draft,
    });
  useImperativeHandle(ref, () => ({
    getContext: () => ({
      code,
      stdin,
      output,
      error: result?.stderr ?? "",
      mode: exercise ? "exercise" : "example",
      execution: running
        ? "代码仍在执行，输出可能不完整。"
        : !result
          ? "尚无完整运行结果，可能尚未运行或已停止。"
          : lastRun.current?.code !== code || lastRun.current?.stdin !== stdin
            ? "当前代码或输入已修改，输出与报错来自上一次运行，请勿直接视为当前代码的结果。"
            : "输出与报错来自当前代码和输入的上一次运行。",
    }),
    startExercise: () => {
      switchMode(true);
      setFocusRequest((value) => value + 1);
      requestAnimationFrame(() => {
        host.current?.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      });
    },
  }));
  function switchMode(next: boolean) {
    if (next === exercise) return;
    stop();
    setExercise(next);
    setResult(null);
    setOutput("");
    setNotice("");
    setRestoreBackup(null);
    store.lesson(lesson.id, {
      mode: next ? "exercise" : "example",
      [exercise ? "exerciseDraft" : "exampleDraft"]: code,
      draft:
        record?.[next ? "exerciseDraft" : "exampleDraft"] ??
        (next ? lesson.exercise.starter : lesson.code),
    });
    setStdin(next ? lesson.exercise.stdin : lesson.stdin);
    setInputOpen(Boolean((next ? lesson.exercise.stdin : lesson.stdin).trim()));
  }
  useEffect(
    () => () => {
      generation.current++;
      runner.current?.stop();
      disposeDOM.current?.();
    },
    [],
  );
  function stop() {
    generation.current++;
    runner.current?.stop();
    disposeDOM.current?.();
    disposeDOM.current = null;
    setRunning(false);
    setInitializing(false);
    setNotice("已停止，可修改后重新运行。");
  }
  const local = lesson.runtime === "local";
  async function run() {
    stop();
    const token = generation.current;
    setNotice("");
    setOutput("");
    setResult(null);
    if (lesson.runtime === "local") return;
    lastRun.current = { code, stdin };
    setRunning(true);
    setInitializing(true);
    if (lesson.runtime === "dom") {
      const iframe = document.createElement("iframe");
      iframe.title = "DOM 运行预览";
      iframe.sandbox.add("allow-scripts");
      iframeHost.current?.replaceChildren(iframe);
      const key = crypto.randomUUID();
      const started = performance.now();
      let stdout = "";
      const finish = (error?: string) => {
        if (token !== generation.current) return;
        clearTimeout(timer);
        setResult({
          status: error ? "error" : "success",
          stdout,
          stderr: error ?? "",
          durationMs: performance.now() - started,
        });
        setRunning(false);
        setInitializing(false);
      };
      const listener = (event: MessageEvent) => {
        if (
          event.source !== iframe.contentWindow ||
          event.data?.key !== key ||
          token !== generation.current
        )
          return;
        setInitializing(false);
        if (event.data.type === "output") {
          stdout += event.data.text;
          setOutput(stdout);
        }
        if (event.data.type === "result") finish(event.data.error);
      };
      const timer = setTimeout(
        () => finish("DOM 初始化执行超时，请检查代码。"),
        5000,
      );
      window.addEventListener("message", listener);
      disposeDOM.current = () => {
        clearTimeout(timer);
        window.removeEventListener("message", listener);
        iframe.remove();
      };
      const encoded = JSON.stringify(code).replace(/</g, "\\u003c");
      iframe.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'"><style>body{font:16px system-ui;padding:16px;color:#193e35}button{padding:8px 16px}</style><body><script>const key=${JSON.stringify(key)};let count=0;const send=(type,data={})=>parent.postMessage({key,type,...data},'*');const log=(...v)=>{const text=v.map(x=>typeof x==='string'?x:JSON.stringify(x)??String(x)).join(' ')+'\\n';count+=text.length;if(count>10000)throw new Error('输出过多');send('output',{text});};window.console={log,info:log,warn:log,error:log};window.onerror=(_m,_s,_l,_c,e)=>send('result',{error:String(e)});try{new Function(${encoded})();send('result');}catch(e){send('result',{error:String(e)});}</script>`;
      return;
    }
    let canvas: OffscreenCanvas | undefined;
    let width = 640,
      height = 340;
    if (lesson.runtime === "three") {
      const supported =
        typeof OffscreenCanvas !== "undefined" &&
        "transferControlToOffscreen" in HTMLCanvasElement.prototype &&
        Boolean(document.createElement("canvas").getContext("webgl2"));
      if (!supported) {
        setNotice(
          "此浏览器未提供 WebGL 2 或 OffscreenCanvas。可以继续阅读，并下载源码到支持的浏览器运行。",
        );
        setRunning(false);
        setInitializing(false);
        return;
      }
      const element = document.createElement("canvas");
      element.setAttribute("aria-label", "Three.js 场景");
      const host = canvasHost.current!;
      width = Math.max(1, host.clientWidth);
      height = 300;
      element.width = width;
      element.height = height;
      host.replaceChildren(element);
      canvas = element.transferControlToOffscreen();
      const observer = new ResizeObserver(() =>
        runner.current?.resize(Math.max(1, host.clientWidth), 300),
      );
      observer.observe(host);
      element.onpointermove = (e) => {
        const rect = element.getBoundingClientRect();
        runner.current?.pointer(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          (-(e.clientY - rect.top) / rect.height) * 2 + 1,
        );
      };
      element.onpointerleave = () => runner.current?.pointer(10, 10);
      disposeDOM.current = () => {
        observer.disconnect();
        element.remove();
      };
    }
    const adapter = new WorkerRunner(lesson.runtime);
    runner.current = adapter;
    try {
      const completed = await adapter.run(
        {
          code,
          stdin,
          baseURL: new URL(import.meta.env.BASE_URL, location.origin).href,
          canvas,
          width,
          height,
        },
        (text) => {
          if (token === generation.current) {
            setOutput(text);
            setInitializing(false);
          }
        },
        (error) => {
          if (token === generation.current) {
            setNotice(error);
            setRunning(false);
          }
        },
      );
      if (token !== generation.current) return;
      setResult(completed);
      setInitializing(false);
      if (lesson.runtime !== "three" || completed.status !== "success")
        setRunning(false);
      if (
        exercise &&
        completed.status === "success" &&
        ["python", "javascript"].includes(lesson.runtime) &&
        matchesOutput(completed.stdout, lesson.exercise.expected)
      )
        store.lesson(lesson.id, { completion: "passed" });
    } catch (error) {
      if (token === generation.current) {
        setNotice(String(error));
        setRunning(false);
        setInitializing(false);
      }
    }
  }
  const expected = exercise ? lesson.exercise.expected : lesson.expected;
  const judged =
    exercise &&
    result?.status === "success" &&
    ["python", "javascript"].includes(lesson.runtime);
  return (
    <section
      ref={host}
      className={styles.playground}
      aria-label="代码工作区"
      data-view={view}
      data-running={running}
      onKeyDownCapture={(event) => {
        if (
          event.key === "Enter" &&
          (event.ctrlKey || event.metaKey) &&
          !event.altKey &&
          !event.shiftKey &&
          !event.nativeEvent.isComposing &&
          !local
        ) {
          event.preventDefault();
          event.stopPropagation();
          if (!running) void run();
        }
      }}
    >
      <div className={styles.editorPane}>
        <div className={styles.editorHeader}>
          <span className={styles.fileName}>
            <span className={styles.fileIcon}>
              <FileCode2 size={18} />
            </span>
            <span>
              <strong>代码实验室</strong>
              <small>
                {exercise ? "practice" : "lesson"}.{track.extension}
              </small>
            </span>
          </span>
          <span
            className={styles.saved}
            data-save-state={store.saveStatus}
            title="草稿自动保存；保存成功后才会显示已保存"
          >
            {store.saveStatus === "error" ? (
              <AlertCircle size={12} />
            ) : store.saveStatus === "saved" ? (
              <CheckCircle2 size={12} />
            ) : (
              <LoaderCircle size={12} className={styles.spinner} />
            )}
            {store.saveStatus === "error"
              ? "暂未保存"
              : store.saveStatus === "saved"
                ? "已保存到本机"
                : "保存中…"}
          </span>
        </div>
        <div
          className={styles.editorTabs}
          role="group"
          aria-label="代码模式"
          data-exercise={exercise}
        >
          <button aria-pressed={!exercise} onClick={() => switchMode(false)}>
            示例
          </button>
          <button aria-pressed={exercise} onClick={() => switchMode(true)}>
            动手练习
          </button>
        </div>
        {exercise && (
          <p className={styles.exercisePrompt}>{lesson.exercise.prompt}</p>
        )}
        <Suspense
          fallback={
            <textarea
              aria-label="代码编辑器"
              className="plainEditor"
              value={code}
              onChange={(e) => saveDraft(e.target.value)}
            />
          }
        >
          <Editor
            focusRequest={focusRequest}
            value={code}
            language={track.editor}
            theme={theme}
            label="代码编辑器"
            onChange={(value) => {
              setRestoreBackup(null);
              saveDraft(value);
            }}
          />
        </Suspense>
      </div>
      <div className={styles.editorActions}>
        <button
          className="iconButton"
          aria-label={exercise ? "恢复练习起始代码" : "恢复示例"}
          title={exercise ? "恢复练习起始代码，可撤销" : "恢复示例，可撤销"}
          onClick={() => {
            const starter = exercise ? lesson.exercise.starter : lesson.code;
            if (code !== starter) {
              stop();
              setRestoreBackup(code);
              saveDraft(starter);
              setResult(null);
              setOutput("");
              setNotice("");
            } else {
              setNotice("当前已经是起始代码。");
            }
          }}
        >
          <RotateCcw size={16} />
        </button>
        <button
          className="iconButton"
          aria-label="复制代码"
          onClick={() =>
            navigator.clipboard
              .writeText(code)
              .then(() => setNotice("代码已复制"))
              .catch(() => setNotice("复制失败，请在编辑器中选择代码"))
          }
        >
          <Copy size={16} />
        </button>
        <button
          className="iconButton"
          aria-label="下载代码"
          onClick={() => download(`${lesson.id}.${track.extension}`, code)}
        >
          <Download size={16} />
        </button>
        <span />
        {!local && (
          <>
            <button
              className="button secondary small"
              disabled={!running}
              onClick={stop}
            >
              <Square size={13} />
              停止
            </button>
            <button
              className="button small"
              onClick={run}
              disabled={running}
              title="运行代码（Ctrl+Enter / ⌘+Enter）"
              aria-keyshortcuts="Control+Enter Meta+Enter"
            >
              {running ? (
                <LoaderCircle size={14} className={styles.spinner} />
              ) : (
                <Play size={14} fill="currentColor" />
              )}
              <span>{exercise ? "运行并检查" : "运行代码"}</span>
              <kbd className={styles.runShortcut} aria-hidden="true">
                ⌘ / Ctrl <CornerDownLeft size={10} />
              </kbd>
            </button>
          </>
        )}
        {local && <span className={styles.localLabel}>本地运行 · 自评</span>}
      </div>
      {restoreBackup !== null && (
        <div className={styles.undoRestore} role="status">
          <span>已恢复起始代码，继续编辑前可撤销。</span>
          <button
            onClick={() => {
              stop();
              saveDraft(restoreBackup);
              setRestoreBackup(null);
              setResult(null);
              setOutput("");
              setNotice("已撤销恢复，原草稿已还原。");
            }}
          >
            <Undo2 size={13} />
            撤销恢复
          </button>
        </div>
      )}
      {["python", "javascript"].includes(lesson.runtime) && (
        <details
          className={styles.stdinLabel}
          open={inputOpen}
          onToggle={(event) => setInputOpen(event.currentTarget.open)}
        >
          <summary>
            <span>
              标准输入 <small>STDIN</small>
            </span>
            <span>
              {stdin.trim()
                ? `${stdin.trimEnd().split("\n").length} 行输入`
                : "可选"}
              <ChevronDown size={13} />
            </span>
          </summary>
          <div>
            <textarea
              aria-label="标准输入"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              placeholder="按行输入数据；没有输入时留空"
              rows={2}
            />
            <p>按行预先填写，代码中的 input() / readline() 会依次读取。</p>
          </div>
        </details>
      )}
      <div className={styles.outputHeader}>
        <span>
          <Terminal size={14} />
          终端 <small>OUTPUT</small>
        </span>
        <div className={styles.outputTools}>
          {onAsk && (
            <button className="button secondary small" onClick={onAsk}>
              问 AI 看代码
            </button>
          )}
          <button
            className="iconButton"
            aria-label="复制输出"
            title="复制输出"
            disabled={!output && !result?.stderr}
            onClick={() =>
              navigator.clipboard
                .writeText([output, result?.stderr].filter(Boolean).join("\n"))
                .then(() => setNotice("输出已复制"))
                .catch(() => setNotice("复制失败，请选取输出文本"))
            }
          >
            <Copy size={13} />
          </button>
          <span
            className={styles.runState}
            data-state={running ? "running" : (result?.status ?? "ready")}
          >
            <i />
            {result
              ? `${Math.round(result.durationMs)} ms`
              : running
                ? "RUNNING"
                : "READY"}
          </span>
        </div>
      </div>
      <div
        className={styles.output}
        data-testid="run-output"
        role="log"
        aria-label="运行结果"
        aria-live="polite"
        aria-busy={initializing}
      >
        {initializing && (
          <p className={styles.initializing}>
            <LoaderCircle size={14} className={styles.spinner} />
            正在初始化本地运行环境
            {lesson.runtime === "python"
              ? "（首次加载 Python 需要一些时间）"
              : ""}
            …
          </p>
        )}
        {output && <pre className={styles.resultText}>{output}</pre>}
        {result?.stderr && <p className={styles.errorText}>{result.stderr}</p>}
        {!output && !result && !running && (
          <div className={styles.outputHint}>
            <span>
              <Terminal size={20} />
            </span>
            <p>
              <strong>
                {local ? "在本地，验证你的想法" : "准备好，运行你的想法"}
              </strong>
              {local
                ? "参考本地运行步骤执行，再核对下方预期结果。"
                : "修改一行代码，看看会发生什么。"}
            </p>
          </div>
        )}
        {judged && (
          <p
            className={
              matchesOutput(result.stdout, expected)
                ? styles.successText
                : styles.errorText
            }
          >
            {matchesOutput(result.stdout, expected) ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}{" "}
            {matchesOutput(result.stdout, expected)
              ? "测试通过 · 已记录为自动通过"
              : "结果不匹配 · 请核对题目和预期输出"}
          </p>
        )}
        {judged && matchesOutput(result.stdout, expected) && (
          <Link
            className={styles.nextLessonLink}
            to={
              lesson.number < 24
                ? `/learn/${track.id}/${lesson.number + 1}`
                : `/tracks/${track.id}`
            }
          >
            <span>
              {lesson.number < 24 ? "继续下一课" : "查看路线与项目"}
              <small>
                {lesson.number < 24
                  ? `第 ${lesson.number + 1} 课 · ${track.name}`
                  : "把学到的知识连接起来"}
              </small>
            </span>
            <ArrowRight size={17} />
          </Link>
        )}
        {notice && (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        )}
      </div>
      {lesson.runtime === "three" && (
        <div className={styles.canvasHost} ref={canvasHost} />
      )}{" "}
      {lesson.runtime === "dom" && (
        <div className={styles.iframeHost} ref={iframeHost} />
      )}
      <details className={styles.expected}>
        <summary>查看预期输出</summary>
        <pre>{expected || "依据场景验收要求观察画面。"}</pre>
      </details>
      {local && (
        <div className={styles.localSetup}>
          <strong>本地运行步骤</strong>
          <p>{track.setup}</p>
          <button
            className="button secondary small"
            onClick={() => store.lesson(lesson.id, { completion: "self" })}
          >
            <CheckCircle2 size={15} />
            我已运行并核对结果
          </button>
        </div>
      )}
    </section>
  );
}
