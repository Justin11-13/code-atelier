import {
  useCallback,
  useEffect,
  useImperativeHandle,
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

export interface AssistantHandle {
  ask: (question: string) => void;
}
interface Message {
  role: "user" | "assistant";
  content: string;
  truncated?: boolean;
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
function Answer({ text }: { text: string }) {
  const [copied, setCopied] = useState(-1);
  return text.split(/(```[\s\S]*?(?:```|$))/g).map((part, i) => {
    if (!part.startsWith("```"))
      return (
        <p key={i}>
          {part.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((piece, index) =>
            piece.startsWith("`") ? (
              <code className={styles.inlineCode} key={index}>
                {piece.slice(1, -1)}
              </code>
            ) : piece.startsWith("**") ? (
              <strong key={index}>{piece.slice(2, -2)}</strong>
            ) : (
              piece
            ),
          )}
        </p>
      );
    const code = part
      .replace(/^```[^\n]*\n?/, "")
      .replace(/```$/, "")
      .trimEnd();
    return (
      <div key={i} className={styles.answerCode}>
        <button
          aria-label="复制助教代码"
          onClick={() =>
            navigator.clipboard
              .writeText(code)
              .then(() => setCopied(i))
              .catch(() => setCopied(-2))
          }
        >
          {copied === i ? <Check size={14} /> : <Copy size={14} />}
          {copied === i ? "已复制" : "复制"}
        </button>
        <pre>
          <code>{code}</code>
        </pre>
        {copied === -2 && <small role="status">复制失败，请选取代码。</small>}
      </div>
    );
  });
}
export function LessonAssistant({
  lesson,
  track,
  playground,
  ref,
}: {
  lesson: Lesson;
  track: LearningTrack;
  playground: React.RefObject<PlaygroundHandle | null>;
  ref?: Ref<AssistantHandle>;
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
  const [contextPreview, setContextPreview] = useState<AssistantContext | null>(
    null,
  );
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
  }, []);
  useDialogFocus(open, dialog, trigger, close);
  useImperativeHandle(ref, () => ({
    ask(value) {
      setQuestion(value);
      setPrompt("请帮我理解这个问题，先给我提示。");
      setOpen(true);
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
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, busy]);
  function captureContext(): AssistantContext {
    const snapshot = playground.current?.getContext();
    return {
      lesson: `${track.name} · 第 ${lesson.number} 课 · ${lesson.title}`,
      explanation: lesson.explanation.join("\n").slice(0, 6000),
      exercise: lesson.exercise.prompt.slice(0, 3000),
      ...(question ? { question: question.slice(0, 6000) } : {}),
      ...(includeCode && snapshot
        ? {
            mode: snapshot.mode,
            code: snapshot.code.slice(0, 16000),
            stdin: snapshot.stdin.slice(0, 6000),
          }
        : {}),
      ...(includeOutput && snapshot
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
            ].slice(-12),
            context: captureContext(),
          };
    pending.current = next;
    setContextPreview(next.context);
    setMessages(next.messages);
    setPrompt("");
    setError("");
    setStatus("");
    setBusy(true);
    controller.current = new AbortController();
    const token = ++generation.current;
    try {
      // Bound history independently from the visible conversation, preserving the latest question.
      let budget = 24000;
      const history: Message[] = [];
      for (const message of [...next.messages].reverse()) {
        const content = message.content.slice(0, Math.min(8000, budget));
        if (!content) break;
        history.unshift({ role: message.role, content });
        budget -= content.length;
      }
      const answer = await api<{ answer: string; truncated: boolean }>(
        "chat",
        { ...next, messages: history },
        controller.current.signal,
      );
      if (token !== generation.current) return;
      setMessages([
        ...next.messages,
        {
          role: "assistant",
          content: answer.answer,
          truncated: answer.truncated,
        },
      ]);
      pending.current = null;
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
  return (
    <>
      <button
        ref={trigger}
        className={styles.launcher}
        aria-label="打开 AI 助教"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          setSettings(false);
        }}
      >
        <Sparkles size={19} />
        <span>问 AI</span>
        <span className={styles.launcherHint}>不懂就问</span>
      </button>
      {visible &&
        createPortal(
          <div
            className={styles.layer}
            data-closing={!open}
            inert={!open}
            aria-hidden={!open}
          >
            <button
              className={styles.backdrop}
              aria-label="关闭 AI 助教"
              onClick={close}
            />
            <section
              ref={dialog}
              className={styles.panel}
              role="dialog"
              aria-modal="true"
              aria-labelledby="assistant-title"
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
                  第 {lesson.number} 课 · {lesson.title}
                </span>
              </div>
              <div className={styles.scroll}>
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
                          setProvider(event.target.value as AssistantProvider);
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
                          <small>
                            {message.role === "user" ? "你" : "AI 助教"}
                          </small>
                          <Answer text={message.content} />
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
                  <details
                    className={styles.context}
                    onToggle={(event) => {
                      if (event.currentTarget.open)
                        setContextPreview(captureContext());
                    }}
                  >
                    <summary>随问题附带的上下文</summary>
                    <label>
                      <input
                        type="checkbox"
                        checked={includeCode}
                        onChange={(event) =>
                          setIncludeCode(event.target.checked)
                        }
                      />
                      当前代码与标准输入（最多 16,000 / 6,000 字符）
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={includeOutput}
                        onChange={(event) =>
                          setIncludeOutput(event.target.checked)
                        }
                      />
                      运行输出与错误（各最多 6,000 字符）
                    </label>
                    <small>
                      始终包含本课讲解与练习要求；不会读取笔记或其他课程。
                    </small>
                    {contextPreview && (
                      <pre>
                        {JSON.stringify(
                          {
                            lesson: contextPreview.lesson,
                            question: question || undefined,
                            ...(includeCode
                              ? {
                                  code: contextPreview.code,
                                  stdin: contextPreview.stdin,
                                }
                              : {}),
                            ...(includeOutput
                              ? {
                                  output: contextPreview.output,
                                  execution: contextPreview.execution,
                                  error: contextPreview.error,
                                }
                              : {}),
                          },
                          null,
                          2,
                        )}
                      </pre>
                    )}
                  </details>
                  <div className={styles.inputBox}>
                    <textarea
                      ref={input}
                      aria-label="向 AI 助教提问"
                      value={prompt}
                      maxLength={8000}
                      disabled={busy}
                      placeholder="哪里不明白？直接问…"
                      onChange={(event) => setPrompt(event.target.value)}
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" &&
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
