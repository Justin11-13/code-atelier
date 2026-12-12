import { useLanguage } from "../language";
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
import { OutputComparison } from "./OutputComparison";
import { MotionGroup } from "./MotionSurface";
import { ScenePreview, type ScenePreviewHandle } from "./ScenePreview";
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
  const { read, tr } = useLanguage();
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
  const scene = useRef<ScenePreviewHandle>(null);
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
    scene.current?.stop();
    disposeDOM.current?.();
    disposeDOM.current = null;
    setRunning(false);
    setInitializing(false);
    setNotice("已停止，可修改后重新运行。");
  }
  const local = lesson.runtime === "local";
  async function run() {
    if (lesson.runtime === "three") {
      scene.current?.run();
      return;
    }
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
      const previewColors =
        theme === "dark"
          ? "color:#e0e0e0;background:#141414;color-scheme:dark"
          : "color:#294465;background:#f6faff;color-scheme:light";
      iframe.srcdoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'"><style>*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none;width:0;height:0}body{font:16px/1.7 system-ui;padding:16px;${previewColors}}button{padding:8px 16px;border:1px solid #82b2df;border-radius:10px;background:#dff0ff;color:#225b99;cursor:pointer}button:active{transform:scale(.97)}button:focus-visible{outline:2px solid #367bc6;outline-offset:3px}</style><body><script>const key=${JSON.stringify(key)};let count=0;const send=(type,data={})=>parent.postMessage({key,type,...data},'*');const log=(...v)=>{const text=v.map(x=>typeof x==='string'?x:JSON.stringify(x)??String(x)).join(' ')+'\\n';count+=text.length;if(count>10000)throw new Error('输出过多');send('output',{text});};window.console={log,info:log,warn:log,error:log};window.onerror=(_m,_s,_l,_c,e)=>send('result',{error:String(e)});try{new Function(${encoded})();send('result');}catch(e){send('result',{error:String(e)});}</script>`;
      return;
    }
    const adapter = new WorkerRunner(lesson.runtime);
    runner.current = adapter;
    try {
      const completed = await adapter.run(
        {
          code,
          stdin,
          baseURL: new URL(import.meta.env.BASE_URL, location.origin).href,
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
  const stale =
    result !== null &&
    (lastRun.current?.code !== code || lastRun.current?.stdin !== stdin);
  const judged =
    exercise &&
    !stale &&
    result?.status === "success" &&
    ["python", "javascript"].includes(lesson.runtime);
  return (
    <section
      ref={host}
      className={styles.playground}
      aria-label={tr("代码工作区")}
      data-view={view}
      data-console={lesson.runtime === "python" || lesson.runtime === "javascript"}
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
          if (!running || lesson.runtime === "three") void run();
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
              <strong>{tr("代码实验室")}</strong>
              <small>
                {exercise ? "practice" : "lesson"}.{track.extension}
              </small>
            </span>
          </span>
          <span
            className={styles.saved}
            data-save-state={store.saveStatus}
            title={tr("草稿自动保存；保存成功后才会显示已保存")}
          >
            {store.saveStatus === "error" ? (
              <AlertCircle size={12} />
            ) : store.saveStatus === "saved" ? (
              <CheckCircle2 size={12} />
            ) : (
              <LoaderCircle size={12} className={styles.spinner} />
            )}
            {store.saveStatus === "error"
              ? tr("暂未保存")
              : store.saveStatus === "saved"
                ? tr("已保存到本机")
                : tr("保存中…")}
          </span>
        </div>
      <MotionGroup activeKey={exercise}
          className={styles.editorTabs}
          role="group"
          aria-label={tr("代码模式")}
          data-exercise={exercise}
        >
          <button aria-pressed={!exercise} onClick={() => switchMode(false)}>
            {tr("示例")}
          </button>
          <button aria-pressed={exercise} onClick={() => switchMode(true)}>
            {tr("动手练习")}
          </button>
      </MotionGroup>
        {exercise && (
          <p className={styles.exercisePrompt}>{read(lesson.exercise.prompt)}</p>
        )}
        <Suspense
          fallback={
            <textarea
              aria-label={tr("代码编辑器")}
              className="plainEditor"
              value={code}
              onChange={(e) => saveDraft(e.target.value)}
            />
          }
        >
          <Editor
            compact
            focusRequest={focusRequest}
            value={code}
            language={track.editor}
            theme={theme}
            label={tr("代码编辑器")}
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
          aria-label={exercise ? tr("恢复练习起始代码") : tr("恢复示例")}
          title={exercise ? tr("恢复练习起始代码，可撤销") : tr("恢复示例，可撤销")}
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
          aria-label={tr("复制代码")}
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
          aria-label={tr("下载代码")}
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
              {tr("停止")}
            </button>
            <button
              className="button small"
              onClick={run}
              disabled={running && lesson.runtime !== "three"}
              title={tr("运行代码（Ctrl+Enter / ⌘+Enter）")}
              aria-keyshortcuts="Control+Enter Meta+Enter"
            >
              {running ? (
                <LoaderCircle size={14} className={styles.spinner} />
              ) : (
                <Play size={14} fill="currentColor" />
              )}
              <span>{exercise ? tr("运行并检查") : tr("运行代码")}</span>
              <kbd className={styles.runShortcut} aria-hidden="true">
                ⌘ / Ctrl <CornerDownLeft size={10} />
              </kbd>
            </button>
          </>
        )}
        {local && <span className={styles.localLabel}>{tr("本地运行 · 自评")}</span>}
      </div>
      {restoreBackup !== null && (
        <div className={styles.undoRestore} role="status">
          <span>{tr("已恢复起始代码，继续编辑前可撤销。")}</span>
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
            {tr("撤销恢复")}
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
              {tr("标准输入")} <small>STDIN</small>
            </span>
            <span>
              {stdin.trim()
                ? tr("{0} 行输入", stdin.trimEnd().split("\n").length)
                : tr("可选")}
              <ChevronDown size={13} />
            </span>
          </summary>
          <div>
            <textarea
              aria-label={tr("标准输入")}
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              placeholder={tr("按行输入数据；没有输入时留空")}
              rows={2}
            />
            <p>{tr("按行预先填写，代码中的 input() / readline() 会依次读取。")}</p>
          </div>
        </details>
      )}
      <div className={styles.outputHeader}>
        <span>
          <Terminal size={14} />
          {tr("终端")} <small>OUTPUT</small>
        </span>
        <div className={styles.outputTools}>
          {onAsk && (
            <button className="button secondary small" onClick={onAsk}>
              {tr("问 AI 看代码")}
            </button>
          )}
          <button
            className="iconButton"
            aria-label={tr("复制输出")}
            title={tr("复制输出")}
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
        aria-label={tr("运行结果")}
        aria-live="polite"
        aria-busy={initializing}
      >
        {stale && (
          <p className={styles.staleOutput}>
            {tr("代码或输入已修改。下方保留上次运行结果，重新运行后会更新。")}
          </p>
        )}
        {initializing && (
          <p className={styles.initializing}>
            <LoaderCircle size={14} className={styles.spinner} />
            {tr("正在初始化本地运行环境")}
            {lesson.runtime === "python"
              ? tr("（首次加载 Python 需要一些时间）")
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
                {local ? tr("在本地，验证你的想法") : tr("准备好，运行你的想法")}
              </strong>
              {local
                ? tr("参考本地运行步骤执行，再核对下方预期结果。")
                : tr("修改一行代码，看看会发生什么。")}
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
              ? tr("测试通过 · 已记录为自动通过")
              : tr("结果不匹配 · 请核对题目和预期输出")}
          </p>
        )}
        {judged && !matchesOutput(result.stdout, expected) && (
          <OutputComparison actual={result.stdout} expected={expected} />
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
              {lesson.number < 24 ? tr("继续下一课") : tr("查看路线与项目")}
              <small>
                {lesson.number < 24
                  ? tr("第 {0} 课 · {1}", lesson.number + 1, track.name)
                  : tr("把学到的知识连接起来")}
              </small>
            </span>
            <ArrowRight size={17} />
          </Link>
        )}
        {notice && (
          <p className={styles.notice} role="status">
            {tr(notice)}
          </p>
        )}
      </div>
      {lesson.runtime === "three" && (
        <ScenePreview
          ref={scene}
          code={code}
          onState={(state) => {
            lastRun.current = { code: state.code, stdin };
            setRunning(state.running);
            setInitializing(state.initializing);
            setOutput(state.output);
            setResult(state.result);
            setNotice("");
          }}
        />
      )}{" "}
      {lesson.runtime === "dom" && (
        <div className={styles.iframeHost} ref={iframeHost} />
      )}
      <details className={styles.expected}>
        <summary>{tr("查看预期输出")}</summary>
        <pre>{expected || tr("依据场景验收要求观察画面。")}</pre>
      </details>
      {local && (
        <div className={styles.localSetup}>
          <strong>{tr("本地运行步骤")}</strong>
          <p>{read(track.setup)}</p>
          <button
            className="button secondary small"
            onClick={() => store.lesson(lesson.id, { completion: "self" })}
          >
            <CheckCircle2 size={15} />
            {tr("我已运行并核对结果")}
          </button>
        </div>
      )}
    </section>
  );
}
