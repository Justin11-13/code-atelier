import { useLanguage } from "../language";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowUp,
  Check,
  ChevronLeft,
  Copy,
  LoaderCircle,
  Settings2,
  Sparkles,
  Square,
  X,
  ArrowDown,
  PanelRightOpen,
  PanelRightClose,
  Move,
  Camera,
} from "lucide-react";
import type { LearningTrack, Lesson } from "../content/types";
import type {
  AssistantContext,
  AssistantConnection as Connection,
  AssistantProvider,
} from "../assistant/protocol";
import type { PlaygroundHandle } from "./Playground";
import { useDialogFocus } from "./useDialogFocus";
import { animateSurface, usePresence } from "./motion";
import styles from "../styles/Assistant.module.css";
import { AssistantAnswer } from "./AssistantAnswer";
import { useMediaQuery } from "./useMediaQuery";
import { AssistantContextPreview } from "./AssistantContextPreview";
import { readPageContext } from "../assistant/page-context";
import { capturePageScreenshot } from "../assistant/screenshot";
import type { PageScreenshot } from "../assistant/protocol";
import { useFloatingWindow } from "./useFloatingWindow";
import { BackendRecovery } from "./BackendRecovery";
import { readEditorContext } from "../assistant/editor-context";
import { AssistantLauncher } from "./AssistantLauncher";
import { MotionContent } from "./MotionSurface";

export interface AssistantHandle {
  ask: (question: string) => void;
}
interface Message {
  role: "user" | "assistant";
  content: string;
  truncated?: boolean;
  provider?: AssistantProvider;
}
async function api<T>(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`/api/assistant/${path}`, {
    method: body === undefined ? "GET" : "POST",
    signal,
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new Error(
      "本机 AI 服务未启动，请用 pnpm dev 或 pnpm preview 运行应用。",
    );
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "请求失败，请重试。");
  return data;
}
export function LessonAssistant({
  lesson,
  track,
  playground,
  ref,
  onDockChange,
  contextLabel,
}: {
  lesson?: Lesson;
  track?: LearningTrack;
  playground?: React.RefObject<PlaygroundHandle | null>;
  ref?: Ref<AssistantHandle>;
  onDockChange?: (docked: boolean) => void;
  contextLabel?: string;
}) {
  const { read, tr } = useLanguage();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [connection, setConnection] = useState<Connection | null>(null);
  const [provider, setProvider] = useState<AssistantProvider>("codex");
  const [model, setModel] = useState("");
  const modelCatalog = connection?.providers.find((item) => item.id === provider);
  const models = modelCatalog?.models ?? [];
  const [saving, setSaving] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [question, setQuestion] = useState("");
  const [includeCode, setIncludeCode] = useState(true);
  const [includeOutput, setIncludeOutput] = useState(true);
  const [includePage, setIncludePage] = useState(true);
  const [includeScreenshot, setIncludeScreenshot] = useState(false);
  const [screenshot, setScreenshot] = useState<PageScreenshot | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [requestPhase, setRequestPhase] = useState<"capture" | "waiting">("waiting");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const wide = useMediaQuery("(min-width: 1280px)");
  const [dockPreference, setDockPreference] = useState(
    () => { try { return localStorage.getItem("atelier-assistant-docked") === "true"; } catch { return false; } },
  );
  // Keep the layout stable until usePresence finishes the exit animation.
  const dockMode = wide && dockPreference;
  const docked = open && dockMode;
  const canFloat = useMediaQuery("(min-width: 761px)");
  const floatMode = canFloat && !dockMode;
  const floating = open && floatMode;
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
    if (open) setUnread(false);
  }, [open]);
  const [showLatest, setShowLatest] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(-1);
  const [elapsed, setElapsed] = useState(0);
  const [unread, setUnread] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true),
    scrollPosition = useRef(0),
    requestStarted = useRef(0);
  const pending = useRef<{
    messages: Message[];
    context: AssistantContext;
  } | null>(null);
  const controller = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const visible = usePresence(open);
  const dialog = useRef<HTMLElement>(null);
  const dockAnimation = useRef<Animation | undefined>(undefined);
  const { reset: resetFloatingWindow, resizeHandlers, ...floatingHandlers } = useFloatingWindow(dialog, visible && floatMode, () => {
    const bounds = dialog.current?.getBoundingClientRect();
    dockAnimation.current?.cancel();
    return bounds;
  });
  const moveFloatingWindow = (move: () => void) => {
    const before = dialog.current?.getBoundingClientRect();
    dockAnimation.current?.cancel();
    move();
    if (dialog.current && before) {
      const after = dialog.current.getBoundingClientRect();
      dockAnimation.current = animateSurface(dialog.current, [
        { translate: `${before.x - after.x}px ${before.y - after.y}px` },
        { translate: "0 0" },
      ]);
    }
  };
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const inputMeasure = useRef<HTMLTextAreaElement | null>(null);
  const resizeInput = useCallback(() => {
    const element = input.current;
    if (!element) return;
    // Measure outside the visible composer so its current numeric height can transition.
    let measure = inputMeasure.current;
    if (!measure) {
      measure = document.createElement("textarea");
      measure.setAttribute("aria-hidden", "true");
      measure.setAttribute("data-assistant-root", "");
      measure.tabIndex = -1;
      measure.disabled = true;
      Object.assign(measure.style, { position: "fixed", top: "0", left: "0", height: "0", minHeight: "0", maxHeight: "none", visibility: "hidden", overflow: "hidden", pointerEvents: "none", transition: "none", margin: "0" });
      document.body.appendChild(measure);
      inputMeasure.current = measure;
    }
    const computed = getComputedStyle(element);
    Object.assign(measure.style, { width: `${element.clientWidth}px`, font: computed.font, lineHeight: computed.lineHeight, letterSpacing: computed.letterSpacing, padding: computed.padding, border: "0", boxSizing: "border-box", overflowWrap: computed.overflowWrap, wordBreak: computed.wordBreak, whiteSpace: computed.whiteSpace });
    measure.value = element.value;
    const availableHeight = Math.min(window.visualViewport?.height ?? innerHeight, dialog.current?.clientHeight ?? innerHeight);
    const height = Math.min(144, Math.max(72, availableHeight * 0.25), Math.max(30, measure.scrollHeight));
    element.style.height = `${height}px`;
    element.style.overflowY = measure.scrollHeight > height ? "auto" : "hidden";
  }, []);
  useEffect(() => () => { inputMeasure.current?.remove(); inputMeasure.current = null; dockAnimation.current?.cancel(); }, []);
  const end = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }, []);
  useDialogFocus(open && !docked && !floating, dialog, trigger, close);
  useEffect(() => { if (floating) input.current?.focus({ preventScroll: true }); }, [floating]);
  useEffect(() => {
    if (!docked && !floating) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); close(); }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [docked, floating, close]);
  useEffect(() => {
    onDockChange?.(docked);
    return () => onDockChange?.(false);
  }, [docked, onDockChange]);
  useLayoutEffect(() => {
    if (open) resizeInput();
  }, [prompt, open, settings, resizeInput]);
  useEffect(() => {
    if (!open || settings || !input.current) return;
    let width = input.current.clientWidth;
    let panelHeight = dialog.current?.clientHeight;
    const observer = new ResizeObserver(() => {
      if (input.current && (width !== input.current.clientWidth || panelHeight !== dialog.current?.clientHeight)) {
        width = input.current.clientWidth;
        panelHeight = dialog.current?.clientHeight;
        resizeInput();
      }
    });
    observer.observe(input.current);
    if (dialog.current) observer.observe(dialog.current);
    window.visualViewport?.addEventListener("resize", resizeInput);
    return () => {
      observer.disconnect();
      window.visualViewport?.removeEventListener("resize", resizeInput);
    };
  }, [open, settings, resizeInput]);
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(
      () =>
        setElapsed(Math.floor((Date.now() - requestStarted.current) / 1000)),
      1000,
    );
    return () => clearInterval(timer);
  }, [busy]);
  useImperativeHandle(ref, () => ({
    ask(value) {
      setQuestion(value);
      setPrompt(tr("请帮我理解这个问题，先给我提示。"));
      setOpen(true);
      setUnread(false);
      setSettings(false);
    },
  }));
  useEffect(
    () => () => {
      generation.current++;
      controller.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (!open) return;
    const abort = new AbortController();
    void api<Connection>("config", undefined, abort.signal)
      .then((value) => {
        setConnection(value);
        setProvider(value.provider);
        setModel(value.model);
      })
      .catch((cause: unknown) => {
        if (!abort.signal.aborted)
          setError(cause instanceof Error ? cause.message : "读取连接失败。");
      });
    return () => abort.abort();
  }, [open]);
  useLayoutEffect(() => {
    if (!open || settings || !scroller.current) return;
    if (!messages.length) scroller.current.scrollTop = 0;
    else if (stickToBottom.current)
      scroller.current.scrollTop = scroller.current.scrollHeight;
    else {
      scroller.current.scrollTop = scrollPosition.current;
      setShowLatest(true);
    }
  }, [open, messages, busy, settings]);
  function captureContext(fullPreview = false): AssistantContext {
    const snapshot = playground?.current?.getContext() ?? readEditorContext();
    return {
      lesson:
        contextLabel ??
        (lesson && track ? tr("{0} · 第 {1} 课 · {2}", track.name, lesson.number, read(lesson.title)) : document.title),
      explanation: lesson ? [
        ...lesson.explanation,
        ...(lesson.guide ? [lesson.guide.overview, ...(lesson.guide.terms ?? []).map(item => `${item.term}：${item.explanation}`), ...lesson.guide.walkthrough.map(step => `第${step.from}–${step.to}行：${step.explanation}`), ...lesson.guide.theory] : []),
      ].join("\n").slice(0, 6000) : "结合当前页面帮助学习者理解编程内容。",
      exercise: lesson ? read(lesson.exercise.prompt).slice(0, 3000) : tr("解释当前页面内容并提供可执行的学习建议。"),
      ...((includePage || fullPreview) ? readPageContext() : {}),
      ...(question ? { question: question.slice(0, 6000) } : {}),
      ...((includeCode || fullPreview) && snapshot
        ? {
            mode: snapshot.mode,
            code: snapshot.code.slice(0, 16000),
            stdin: snapshot.stdin.slice(0, 6000),
          }
        : {}),
      ...((includeOutput || fullPreview) && snapshot
        ? {
            output: snapshot.output.slice(0, 6000),
            error: snapshot.error.slice(0, 6000),
            execution: snapshot.execution,
          }
        : {}),
    };
  }
  async function reconnect() {
    const value = await api<Connection>("config", undefined, AbortSignal.timeout(10000));
    setConnection(value); setProvider(value.provider); setModel(value.model); setError("");
  }
  async function previewScreenshot() {
    if (capturing || busy) return;
    setCapturing(true); setError("");
    try { setScreenshot(await capturePageScreenshot()); }
    catch { setError("截图失败。请先运行画布再试，或关闭截图选项发送文字和代码。"); }
    finally { setCapturing(false); }
  }
  async function submit(retry = false) {
    if (busy || capturing || !connection?.configured || (!retry && !prompt.trim())) return;
    const next = {
            messages: retry && pending.current ? pending.current.messages : [
              ...messages,
              { role: "user" as const, content: prompt.trim() },
            ],
            context: captureContext(),
          };
    pending.current = next;
    setMessages(next.messages);
    if (!retry) {
      setPrompt("");
      input.current?.focus({ preventScroll: true });
    }
    setError("");
    setStatus("");
    setBusy(true);
    setRequestPhase(includeScreenshot ? "capture" : "waiting");
    setElapsed(0);
    requestStarted.current = Date.now();
    stickToBottom.current = true;
    setShowLatest(false);
    controller.current = new AbortController();
    const token = ++generation.current;
    try {
      if (includeScreenshot) {
        const image = await capturePageScreenshot();
        if (token !== generation.current) return;
        next.context.screenshot = image; setScreenshot(image);
      }
      setRequestPhase("waiting");
      // Bound history independently from the visible conversation, preserving the latest question.
      let budget = 24000;
      const history: Message[] = [];
      for (const message of [...next.messages].slice(-12).reverse()) {
        const content = message.content.slice(0, Math.min(8000, budget));
        if (!content) break;
        history.unshift({ role: message.role, content });
        budget -= content.length;
      }
      const answer = await api<{
        answer: string;
        truncated: boolean;
        provider?: AssistantProvider;
      }>("chat", { ...next, messages: history }, controller.current.signal);
      if (token !== generation.current) return;
      setMessages([
        ...next.messages,
        {
          role: "assistant",
          content: answer.answer,
          truncated: answer.truncated,
          provider: answer.provider ?? connection.provider,
        },
      ]);
      pending.current = null;
      if (!openRef.current) setUnread(true);
    } catch (cause) {
      if (token === generation.current)
        setError(cause instanceof Error ? cause.message : "连接失败，请重试。");
    } finally {
      if (token === generation.current) setBusy(false);
    }
  }
  function stop() {
    generation.current++;
    controller.current?.abort();
    setBusy(false);
    setStatus("已取消等待，可以重试上一问题。");
    input.current?.focus({ preventScroll: true });
  }
  function goLatest() {
    stickToBottom.current = true;
    setShowLatest(false);
    scroller.current?.scrollTo({
      top: scroller.current.scrollHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <>
      <AssistantLauncher
        buttonRef={trigger}
        open={open}
        busy={busy}
        unread={unread}
        onOpen={() => {
          setOpen(true);
          setSettings(false);
          setUnread(false);
        }}
      />
      {visible &&
        createPortal(
          <div
            className={styles.layer}
            data-closing={!open}
            data-docked={dockMode}
            data-floating={floatMode}
            data-assistant-root
            inert={!open}
            aria-hidden={!open}
          >
            {!dockMode && !floatMode && (
              <button
                className={styles.backdrop}
                tabIndex={-1}
                aria-label={tr("关闭 AI 助教")}
                onClick={close}
              />
            )}
            <section
              ref={dialog}
              className={styles.panel}
              role="dialog"
              aria-modal={dockMode || floatMode ? undefined : true}
              aria-labelledby="assistant-title"
              onKeyDown={(event) => {
                if ((docked || floating) && event.key === "Escape") {
                  event.preventDefault();
                  event.stopPropagation();
                  close();
                }
              }}
            >
              <header className={styles.header} {...floatingHandlers} onKeyDown={event => {
                if (floatMode && event.target === event.currentTarget && event.key.startsWith("Arrow"))
                  moveFloatingWindow(() => floatingHandlers.onKeyDown(event));
                else floatingHandlers.onKeyDown(event);
              }} tabIndex={floatMode ? 0 : undefined} role={floatMode ? "group" : undefined} aria-label={floatMode ? tr("拖动助教窗口，方向键移动") : undefined}>
                <span className={styles.emblem}>
                  <Sparkles size={22} />
                </span>
                <div>
                  <h2 id="assistant-title">{lesson ? tr("课内 AI 助教") : tr("页面 AI 助教")}</h2>
                  <p>
                    {connection?.configured
                      ? tr("{0} · {1}", connection.provider === "codex" ? "Codex CLI" : "Claude Code CLI", connection.model || tr("默认模型"))
                      : tr("把问题留在学习现场")}
                  </p>
                </div>
                {floatMode && <button className="iconButton" aria-label={tr("重置助教窗口位置")} title={tr("拖动标题栏移动；方向键微调；点击回到右侧")} onClick={() => moveFloatingWindow(resetFloatingWindow)}><Move size={16} /></button>}
                <button
                  className="iconButton"
                  aria-label={tr("模型连接设置")}
                  disabled={busy}
                  onClick={() => {
                    setSettings(!settings);
                    setError("");
                  }}
                >
                  <Settings2 size={18} />
                </button>
                {wide && (
                  <button
                    className={styles.dockToggle}
                    data-dock-toggle
                    aria-label={dockMode ? tr("切换浮层模式") : tr("并排学习")}
                    title={dockMode ? tr("切回浮层") : tr("边看代码，边问助教")}
                    aria-pressed={dockMode}
                    onClick={() => {
                      const before = dialog.current?.getBoundingClientRect();
                      dockAnimation.current?.cancel();
                      const next = !dockPreference;
                      setDockPreference(next);
                      try { localStorage.setItem(
                        "atelier-assistant-docked",
                        String(next),
                      ); } catch { /* Layout preferences are optional when storage is unavailable. */ }
                      requestAnimationFrame(() => {
                        if (dialog.current && before) {
                          const after = dialog.current.getBoundingClientRect();
                          dockAnimation.current = animateSurface(dialog.current, [
                            { translate: `${before.x - after.x}px ${before.y - after.y}px` },
                            { translate: "0 0" },
                          ]);
                        }
                        dialog.current
                          ?.querySelector<HTMLButtonElement>(
                            "[data-dock-toggle]",
                          )
                          ?.focus();
                      });
                    }}
                  >
                    {dockMode ? (
                      <PanelRightClose size={17} />
                    ) : (
                      <PanelRightOpen size={17} />
                    )}
                    <span>{dockMode ? tr("浮层") : tr("并排")}</span>
                  </button>
                )}
                <button
                  data-dialog-close
                  className="iconButton"
                  aria-label={tr("关闭助教")}
                  onClick={close}
                >
                  <X size={20} />
                </button>
              </header>
              <div className={styles.lessonLabel}>
                {track?.name ?? tr("当前页面")}
                <span>
                  {contextLabel ?? (lesson ? tr("第 {0} 课 · {1}", lesson.number, read(lesson.title)) : document.title)}
                </span>
              </div>
              <MotionContent activeKey={settings} className={styles.scrollArea}>
                <div
                  ref={scroller}
                  className={styles.scroll}
                  onScroll={(event) => {
                    const element = event.currentTarget;
                    scrollPosition.current = element.scrollTop;
                    stickToBottom.current =
                      element.scrollHeight -
                        element.scrollTop -
                        element.clientHeight <
                      72;
                    if (stickToBottom.current) setShowLatest(false);
                  }}
                >
                  {settings ? (
                    <form
                      className={styles.configuration}
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (saving) return;
                        setSaving(true);
                        setError("");
                        void api<Connection>("config", { provider, model })
                          .then((value) => {
                            setConnection(value);
                            setSettings(false);
                            setStatus(
                              tr("CLI 已选择；发送问题时才会调用，使用它已有的登录。"),
                            );
                          })
                          .catch((cause: unknown) =>
                            setError(
                              cause instanceof Error
                                ? cause.message
                                : tr("保存失败。"),
                            ),
                          )
                          .finally(() => setSaving(false));
                      }}
                    >
                      <button
                        type="button"
                        className={styles.backLink}
                        onClick={() => setSettings(false)}
                      >
                        <ChevronLeft size={15} />
                        {tr("返回提问")}
                      </button>
                      <h3>{tr("使用本机 CLI")}</h3>
                      <p>
                        {tr("沿用 Codex 或 Claude Code 已有的登录。无需在网页填写 API key，选择后即可在课程里提问。")}
                      </p>
                      <label>
                        {tr("助教 CLI")}
                        <select
                          value={provider}
                          onChange={(event) => {
                            setProvider(
                              event.target.value as AssistantProvider,
                            );
                            setModel("");
                          }}
                        >
                          <option value="codex">Codex CLI</option>
                          <option value="claude">Claude Code CLI</option>
                        </select>
                      </label>
                      <div className={styles.cliStatus}>
                        {connection?.providers.map((item) => (
                          <p key={item.id}>
                            <span>
                              {item.id === "codex" ? "Codex" : "Claude Code"}
                            </span>
                            <strong>
                              {item.installed ? item.version : tr("未检测到安装")}
                            </strong>
                          </p>
                        ))}
                      </div>
                      <label>
                        {tr("模型")}
                        <select
                          value={model}
                          onChange={(event) => setModel(event.target.value)}
                          aria-describedby="assistant-model-source"
                        >
                          <option value="">{tr("CLI 默认模型")}</option>
                          {models.map((item) => <option key={item.id} value={item.id}>{tr(item.label)}</option>)}
                          {model && !models.some((item) => item.id === model) && <option value={model}>{tr("当前配置 ·")} {model}</option>}
                        </select>
                      </label>
                      <small id="assistant-model-source">{modelCatalog?.modelSource === "local-cache" ? tr("型号来自本机 Codex 缓存。") : modelCatalog?.modelSource === "cli-aliases" ? tr("使用 Claude CLI 模型别名。") : tr("未读取到模型列表，可使用 CLI 默认模型。")}{tr("实际可用性以当前 CLI 账号为准。")}</small>
                      <small>
                        {tr("首次使用请先在终端登录：")}
                        {provider === "codex"
                          ? "codex login"
                          : "claude auth login"}
                        {tr("。安装检测不代表登录和额度可用，发送时会显示具体错误。助教请求在独立工作目录中运行，不修改你的课程或项目。")}
                      </small>
                      <BackendRecovery reconnect={reconnect} disabled={busy} />
                      <button className="button" disabled={saving}>
                        {saving ? (
                          <LoaderCircle size={16} className={styles.spinner} />
                        ) : (
                          <Check size={16} />
                        )}
                        {saving ? tr("保存中…") : tr("保存连接设置")}
                      </button>
                    </form>
                  ) : (
                    <>
                      {!messages.length && (
                        <div className={styles.welcome}>
                          <span>
                            <Sparkles size={26} />
                          </span>
                          <h3>{tr("卡住了？一起拆开看看。")}</h3>
                          <p>
                            {tr("你不必重新描述整个页面。课程、题目和你选择的代码上下文，会随问题一起发给助教。")}
                          </p>
                          <div className={styles.suggestions}>
                            {[
                              "用更简单的方式解释本课",
                              "给我一点练习提示，先别给完整答案",
                              "帮我定位当前代码的错误",
                            ].map((text) => (
                              <button
                                key={text}
                                onClick={() => {
                                  setPrompt(tr(text));
                                  input.current?.focus();
                                }}
                              >
                                {tr(text)}
                                <ArrowUp size={14} />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {!connection?.configured && (
                        <div className={styles.connectCard}>
                          <strong>
                            {connection
                              ? tr("尚未检测到所选 CLI")
                              : tr("正在检测本机 CLI…")}
                          </strong>
                          <p>
                            {tr("通过本机 Node 服务连接 Codex / Claude Code，使用各自已登录的账号。")}
                          </p>
                          <button
                            className="button secondary small"
                            onClick={() => {
                              setSettings(true);
                              setError("");
                            }}
                          >
                            {tr("选择助教 CLI")}
                            <Settings2 size={14} />
                          </button>
                        </div>
                      )}
                      <div className={styles.messages} aria-label={tr("助教对话")}>
                        {messages.map((message, i) => (
                          <article
                            key={i}
                            className={
                              message.role === "user"
                                ? styles.userMessage
                                : styles.assistantMessage
                            }
                          >
                            <div className={styles.messageHeader}>
                              <small>
                                {message.role === "user"
                                  ? tr("你")
                                  : tr("AI 助教{0}", message.provider ? ` · ${message.provider === "codex" ? "Codex" : "Claude"}` : "")}
                              </small>
                              {message.role === "assistant" && (
                                <button
                                  className={styles.copyAnswer}
                                  aria-label={tr("复制回答")}
                                  title={tr("复制完整回答")}
                                  onClick={() => {
                                    void navigator.clipboard
                                      .writeText(message.content)
                                      .then(() => setCopiedMessage(i))
                                      .catch(() =>
                                        setStatus("复制失败，请选取回答文本。"),
                                      );
                                  }}
                                >
                                  {copiedMessage === i ? (
                                    <Check size={13} />
                                  ) : (
                                    <Copy size={13} />
                                  )}
                                  {copiedMessage === i ? tr("已复制") : tr("复制")}
                                </button>
                              )}
                            </div>
                            <AssistantAnswer text={message.content} />
                            {message.truncated && (
                              <small>{tr("回答达到长度限制，可请助教继续。")}</small>
                            )}
                          </article>
                        ))}
                      </div>
                      {busy && (
                        <div className={styles.thinking} role="status">
                          <LoaderCircle size={15} className={styles.spinner} />
                          {requestPhase === "capture" ? tr("正在准备当前页面截图…") : tr("正在等待助教回答…")}
                          <small aria-hidden="true">{elapsed} {tr("秒")}</small>
                        </div>
                      )}
                      <div ref={end} />
                    </>
                  )}
                  {error && (
                    <div className={styles.error} role="alert">
                      {tr(error)}
                      <BackendRecovery reconnect={reconnect} disabled={busy} />
                      {pending.current && !busy && !settings && (
                        <button onClick={() => void submit(true)}>
                          {tr("重试上一问题")}
                        </button>
                      )}
                    </div>
                  )}
                  {status && (
                    <p className={styles.status} role="status">
                      {tr(status)}
                      {pending.current && !busy && !error && (
                        <button onClick={() => void submit(true)}>
                          {tr("重试上一问题")}
                        </button>
                      )}
                    </p>
                  )}
                </div>
                {showLatest && !settings && (
                  <button className={styles.latest} onClick={goLatest}>
                    <ArrowDown size={14} />
                    {tr("回到最新回答")}
                  </button>
                )}
              </MotionContent>
              {!settings && (
                <footer className={styles.composer}>
                  {question && (
                    <div className={styles.questionChip}>
                      <span>{tr("已附带问题上下文")}</span>
                      <button
                        aria-label={tr("移除问题上下文")}
                        onClick={() => setQuestion("")}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}
                  <div className={styles.inputBox} role="group" aria-label={tr("问题输入区")}>
                    <div className={styles.inputRow}>
                      <textarea
                        ref={input}
                        aria-label={tr("向 AI 助教提问")}
                        aria-description={tr("Enter 发送，Shift+Enter 换行；支持粘贴代码。")}
                        title={tr("Enter 发送 · Shift+Enter 换行")}
                        value={prompt}
                        maxLength={8000}
                        placeholder={busy ? tr("可以先写下一个问题…") : tr("输入问题，或粘贴不理解的代码…")}
                        enterKeyHint="send"
                        spellCheck={false}
                        onChange={(event) => setPrompt(event.target.value)}
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter" &&
                            !busy &&
                            !capturing &&
                            !event.shiftKey &&
                            !event.nativeEvent.isComposing &&
                            event.keyCode !== 229
                          ) {
                            event.preventDefault();
                            void submit();
                          }
                        }}
                        rows={1}
                      />
                      <button
                        type="button"
                        className={styles.send}
                        data-busy={busy}
                        aria-label={busy ? tr("停止 AI 回答") : tr("发送问题")}
                        title={busy ? tr("停止回答，保留下一问题的草稿") : capturing ? tr("正在准备截图…") : !connection?.configured ? tr("请先连接 AI 助教") : !prompt.trim() ? tr("输入问题后发送") : tr("发送问题 · Enter")}
                        disabled={capturing || (!busy && (!connection?.configured || !prompt.trim()))}
                        onClick={() => (busy ? stop() : void submit())}
                      >
                        {busy ? <Square size={16} fill="currentColor" /> : <ArrowUp size={20} strokeWidth={2.5} />}
                      </button>
                    </div>
                    {prompt.length >= 7600 && <small className={styles.inputLimit} role="status">{prompt.length.toLocaleString()} {tr("/ 8,000 字")}</small>}
                    <div className={styles.composerTools}>
                      <AssistantContextPreview
                        capture={() => captureContext(true)}
                        includeCode={includeCode}
                        includeOutput={includeOutput}
                        onCodeChange={setIncludeCode}
                        onOutputChange={setIncludeOutput}
                        includePage={includePage}
                        onPageChange={setIncludePage}
                      >
                        <p className={styles.contextNote}>
                          {connection?.configured ? tr("由 {0} CLI 发送至其模型服务，使用其账号额度。", connection.provider === "codex" ? "Codex" : "Claude Code") : tr("Enter 发送，Shift+Enter 换行。")}
                          {tr("当前页对话仅存内存，AI 回答需结合运行结果判断。")}
                        </p>
                      </AssistantContextPreview>
                      <div className={styles.captureControls}>
                        <label title={tr("发送时自动截图；会增加等待时间，纯代码问题可关闭。")}><input aria-label={tr("发送时自动截图")} type="checkbox" checked={includeScreenshot} onChange={(event) => setIncludeScreenshot(event.target.checked)} disabled={busy || capturing} /><span>{tr("自动截图")}</span></label>
                        <button type="button" disabled={busy || capturing} onClick={() => { void previewScreenshot(); }}><Camera size={14} /><span>{capturing ? tr("正在截图…") : tr("截图预览")}</span></button>
                      </div>
                    </div>
                  </div>
                  {screenshot && <details className={styles.screenshotPreview}><summary>{tr("查看页面截图 ·")} {screenshot.width}×{screenshot.height} · {new Date(screenshot.capturedAt).toLocaleTimeString()}</summary><img src={screenshot.dataUrl} alt={tr("当前 App 页面截图预览")} /><p>{tr("截图仅在勾选后随问题发送；助手窗口与笔记输入会隐藏。发送时重新截取当前画面。")}</p><button type="button" onClick={() => setScreenshot(null)}>{tr("移除预览")}</button></details>}
                </footer>
              )}
              {floatMode && (["sw", "se"] as const).map(corner => <button
                key={corner}
                type="button"
                className={styles.resizeHandle}
                data-corner={corner}
                aria-label={tr("从{0}下角调整助教窗口大小", corner === "sw" ? tr("左") : tr("右"))}
                title={tr("拖动缩放；方向键调整宽高，Shift 加速")}
                {...resizeHandlers(corner)}
              />)}
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
