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
} from "lucide-react";
import type { LearningTrack, Lesson } from "../content/types";
import type {
  AssistantContext,
  AssistantConnection as Connection,
  AssistantProvider,
} from "../assistant/protocol";
import type { PlaygroundHandle } from "./Playground";
import { useDialogFocus } from "./useDialogFocus";
import { usePresence } from "./motion";
import styles from "../styles/Assistant.module.css";
import { AssistantAnswer } from "./AssistantAnswer";
import { useMediaQuery } from "./useMediaQuery";
import { AssistantContextPreview } from "./AssistantContextPreview";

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
  lesson: Lesson;
  track: LearningTrack;
  playground: React.RefObject<PlaygroundHandle | null>;
  ref?: Ref<AssistantHandle>;
  onDockChange?: (docked: boolean) => void;
  contextLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [connection, setConnection] = useState<Connection | null>(null);
  const [provider, setProvider] = useState<AssistantProvider>("codex");
  const [model, setModel] = useState("");
  const [saving, setSaving] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [question, setQuestion] = useState("");
  const [includeCode, setIncludeCode] = useState(true);
  const [includeOutput, setIncludeOutput] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const wide = useMediaQuery("(min-width: 1280px)");
  const [dockPreference, setDockPreference] = useState(
    () => localStorage.getItem("atelier-assistant-docked") === "true",
  );
  const docked = open && wide && dockPreference;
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
  const dialog = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const visible = usePresence(open);
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }, []);
  useDialogFocus(open && !docked, dialog, trigger, close);
  useEffect(() => {
    onDockChange?.(docked);
    return () => onDockChange?.(false);
  }, [docked, onDockChange]);
  useLayoutEffect(() => {
    if (!open || !input.current) return;
    input.current.style.height = "auto";
    input.current.style.height =
      Math.min(144, Math.max(52, input.current.scrollHeight)) + "px";
  }, [prompt, open, settings]);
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
      setPrompt("请帮我理解这个问题，先给我提示。");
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
    const snapshot = playground.current?.getContext();
    return {
      lesson:
        contextLabel ??
        `${track.name} · 第 ${lesson.number} 课 · ${lesson.title}`,
      explanation: lesson.explanation.join("\n").slice(0, 6000),
      exercise: lesson.exercise.prompt.slice(0, 3000),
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
  async function submit(retry = false) {
    if (busy || !connection?.configured || (!retry && !prompt.trim())) return;
    const next =
      retry && pending.current
        ? pending.current
        : {
            messages: [
              ...messages,
              { role: "user" as const, content: prompt.trim() },
            ],
            context: captureContext(),
          };
    pending.current = next;
    setMessages(next.messages);
    if (!retry) setPrompt("");
    setError("");
    setStatus("");
    setBusy(true);
    setElapsed(0);
    requestStarted.current = Date.now();
    stickToBottom.current = true;
    setShowLatest(false);
    controller.current = new AbortController();
    const token = ++generation.current;
    try {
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
      <button
        ref={trigger}
        className={styles.launcher}
        aria-label="打开 AI 助教"
        aria-haspopup="dialog"
        data-open={open}
        onClick={() => {
          setOpen(true);
          setSettings(false);
          setUnread(false);
        }}
      >
        {busy ? (
          <LoaderCircle size={19} className={styles.spinner} />
        ) : (
          <Sparkles size={19} />
        )}
        <span>问 AI</span>
        <span className={styles.launcherHint}>
          {busy ? "正在回答" : unread ? "回答已就绪" : "不懂就问"}
        </span>
      </button>
      {visible &&
        createPortal(
          <div
            className={styles.layer}
            data-closing={!open}
            data-docked={docked}
            inert={!open}
            aria-hidden={!open}
          >
            {!docked && (
              <button
                className={styles.backdrop}
                aria-label="关闭 AI 助教"
                onClick={close}
              />
            )}
            <section
              ref={dialog}
              className={styles.panel}
              role="dialog"
              aria-modal={docked ? undefined : true}
              aria-labelledby="assistant-title"
              onKeyDown={(event) => {
                if (docked && event.key === "Escape") {
                  event.preventDefault();
                  event.stopPropagation();
                  close();
                }
              }}
            >
              <header className={styles.header}>
                <span className={styles.emblem}>
                  <Sparkles size={22} />
                </span>
                <div>
                  <h2 id="assistant-title">课内 AI 助教</h2>
                  <p>
                    {connection?.configured
                      ? `${connection.provider === "codex" ? "Codex CLI" : "Claude Code CLI"} · ${connection.model || "默认模型"}`
                      : "把问题留在学习现场"}
                  </p>
                </div>
                <button
                  className="iconButton"
                  aria-label="模型连接设置"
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
                    aria-label={docked ? "切换浮层模式" : "并排学习"}
                    title={docked ? "切回浮层" : "边看代码，边问助教"}
                    aria-pressed={docked}
                    onClick={() => {
                      const next = !dockPreference;
                      setDockPreference(next);
                      localStorage.setItem(
                        "atelier-assistant-docked",
                        String(next),
                      );
                      requestAnimationFrame(() =>
                        dialog.current
                          ?.querySelector<HTMLButtonElement>(
                            "[data-dock-toggle]",
                          )
                          ?.focus(),
                      );
                    }}
                  >
                    {docked ? (
                      <PanelRightClose size={17} />
                    ) : (
                      <PanelRightOpen size={17} />
                    )}
                    <span>{docked ? "浮层" : "并排"}</span>
                  </button>
                )}
                <button
                  data-dialog-close
                  className="iconButton"
                  aria-label="关闭助教"
                  onClick={close}
                >
                  <X size={20} />
                </button>
              </header>
              <div className={styles.lessonLabel}>
                {track.name}
                <span>
                  {contextLabel ?? `第 ${lesson.number} 课 · ${lesson.title}`}
                </span>
              </div>
              <div className={styles.scrollArea}>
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
                              "CLI 已选择；发送问题时才会调用，使用它已有的登录。",
                            );
                          })
                          .catch((cause: unknown) =>
                            setError(
                              cause instanceof Error
                                ? cause.message
                                : "保存失败。",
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
                        返回提问
                      </button>
                      <h3>使用本机 CLI</h3>
                      <p>
                        沿用 Codex 或 Claude Code 已有的登录。无需在网页填写 API
                        key，选择后即可在课程里提问。
                      </p>
                      <label>
                        助教 CLI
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
                              {item.installed ? item.version : "未检测到安装"}
                            </strong>
                          </p>
                        ))}
                      </div>
                      <label>
                        模型 ID（可选）
                        <input
                          value={model}
                          maxLength={120}
                          onChange={(event) => setModel(event.target.value)}
                          placeholder="留空使用 CLI 默认模型"
                          autoComplete="off"
                        />
                      </label>
                      <small>
                        首次使用请先在终端登录：
                        {provider === "codex"
                          ? "codex login"
                          : "claude auth login"}
                        。安装检测不代表登录和额度可用，发送时会显示具体错误。助教请求在独立工作目录中运行，不修改你的课程或项目。
                      </small>
                      <button className="button" disabled={saving}>
                        {saving ? (
                          <LoaderCircle size={16} className={styles.spinner} />
                        ) : (
                          <Check size={16} />
                        )}
                        {saving ? "保存中…" : "保存连接设置"}
                      </button>
                    </form>
                  ) : (
                    <>
                      {!messages.length && (
                        <div className={styles.welcome}>
                          <span>
                            <Sparkles size={26} />
                          </span>
                          <h3>卡住了？一起拆开看看。</h3>
                          <p>
                            你不必重新描述整个页面。课程、题目和你选择的代码上下文，会随问题一起发给助教。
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
                                  setPrompt(text);
                                  input.current?.focus();
                                }}
                              >
                                {text}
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
                              ? "尚未检测到所选 CLI"
                              : "正在检测本机 CLI…"}
                          </strong>
                          <p>
                            通过本机 Node 服务连接 Codex / Claude
                            Code，使用各自已登录的账号。
                          </p>
                          <button
                            className="button secondary small"
                            onClick={() => {
                              setSettings(true);
                              setError("");
                            }}
                          >
                            选择助教 CLI
                            <Settings2 size={14} />
                          </button>
                        </div>
                      )}
                      <div className={styles.messages} aria-label="助教对话">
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
                                  ? "你"
                                  : `AI 助教${message.provider ? ` · ${message.provider === "codex" ? "Codex" : "Claude"}` : ""}`}
                              </small>
                              {message.role === "assistant" && (
                                <button
                                  className={styles.copyAnswer}
                                  aria-label="复制回答"
                                  title="复制完整回答"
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
                                  {copiedMessage === i ? "已复制" : "复制"}
                                </button>
                              )}
                            </div>
                            <AssistantAnswer text={message.content} />
                            {message.truncated && (
                              <small>回答达到长度限制，可请助教继续。</small>
                            )}
                          </article>
                        ))}
                      </div>
                      {busy && (
                        <div className={styles.thinking} role="status">
                          <LoaderCircle size={15} className={styles.spinner} />
                          正在结合本课思考…
                          <small aria-hidden="true">{elapsed} 秒</small>
                        </div>
                      )}
                      <div ref={end} />
                    </>
                  )}
                  {error && (
                    <div className={styles.error} role="alert">
                      {error}
                      {pending.current && !busy && !settings && (
                        <button onClick={() => void submit(true)}>
                          重试上一问题
                        </button>
                      )}
                    </div>
                  )}
                  {status && (
                    <p className={styles.status} role="status">
                      {status}
                      {pending.current && !busy && !error && (
                        <button onClick={() => void submit(true)}>
                          重试上一问题
                        </button>
                      )}
                    </p>
                  )}
                </div>
                {showLatest && !settings && (
                  <button className={styles.latest} onClick={goLatest}>
                    <ArrowDown size={14} />
                    回到最新回答
                  </button>
                )}
              </div>
              {!settings && (
                <footer className={styles.composer}>
                  {question && (
                    <div className={styles.questionChip}>
                      <span>已附带问题上下文</span>
                      <button
                        aria-label="移除问题上下文"
                        onClick={() => setQuestion("")}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}
                  <AssistantContextPreview
                    capture={() => captureContext(true)}
                    includeCode={includeCode}
                    includeOutput={includeOutput}
                    onCodeChange={setIncludeCode}
                    onOutputChange={setIncludeOutput}
                  />
                  <div className={styles.inputBox}>
                    <textarea
                      ref={input}
                      aria-label="向 AI 助教提问"
                      value={prompt}
                      maxLength={8000}
                      placeholder={
                        busy ? "可以先写下一个问题…" : "哪里不明白？直接问…"
                      }
                      onChange={(event) => setPrompt(event.target.value)}
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" &&
                          !busy &&
                          !event.shiftKey &&
                          !event.nativeEvent.isComposing &&
                          event.keyCode !== 229
                        ) {
                          event.preventDefault();
                          void submit();
                        }
                      }}
                      rows={3}
                    />
                    <button
                      className={styles.send}
                      aria-label={busy ? "停止 AI 回答" : "发送问题"}
                      disabled={
                        !busy && (!connection?.configured || !prompt.trim())
                      }
                      onClick={() => (busy ? stop() : void submit())}
                    >
                      {busy ? <Square size={17} /> : <ArrowUp size={20} />}
                    </button>
                  </div>
                  <small className={styles.footnote}>
                    {connection?.configured
                      ? `由 ${connection.provider === "codex" ? "Codex" : "Claude Code"} CLI 发送至其模型服务 · 使用其账号额度`
                      : "Enter 发送 · Shift+Enter 换行"}
                    <br />
                    当前课对话仅存内存 · AI 回答需结合运行结果判断
                  </small>
                </footer>
              )}
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
