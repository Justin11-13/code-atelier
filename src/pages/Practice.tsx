import {
  lazy,
  Suspense,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Download,
  GraduationCap,
  Play,
  Search,
  Sparkles,
  Square,
} from "lucide-react";
import { tracks, getTrack } from "../content/catalog";
import {
  getPractice,
  practiceKinds,
  practiceQuestions,
  practiceTracks,
} from "../content/practice";
import type { PracticeQuestion } from "../content/practice/types";
import type { Lesson } from "../content/types";
import { CodeBlock, download, TrackMark } from "../components/common";
import { MotionList } from "../components/MotionSurface";
import {
  LessonAssistant,
  type AssistantHandle,
} from "../components/LessonAssistant";
import type { PlaygroundHandle } from "../components/Playground";
import { WorkerRunner } from "../runners/adapter";
import type { RunResult } from "../runners/protocol";
import { useStore } from "../store/Store";
import app from "../styles/App.module.css";
import discovery from "../styles/Discovery.module.css";
import styles from "../styles/Practice.module.css";
import { CodeWalkthrough } from "../components/CodeWalkthrough";
import { ReferenceStatus, useReferenceGuides } from "../components/ReferenceTeaching";
const Editor = lazy(() => import("../components/Editor"));
export default function PracticePage({ theme }: { theme: string }) {
  const { questionId } = useParams();
  const [params, setParams] = useSearchParams();
  const store = useStore();
  const query = params.get("q") ?? "",
    language = getTrack(params.get("language") ?? "")?.id ?? "all";
  const kind = Object.hasOwn(practiceKinds, params.get("kind") ?? "")
    ? params.get("kind")!
    : "all";
  const level = ["Degree", "Intern"].includes(params.get("level") ?? "")
    ? params.get("level")!
    : "all";
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== "all") next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  if (questionId) {
    const question = getPractice(questionId);
    return question ? (
      <PracticeDetail
        key={question.id}
        question={question}
        theme={theme}
        back={"/practice" + (params.size ? "?" + params.toString() : "")}
      />
    ) : (
      <div className={app.empty}>
        <h1>没有找到这道训练题</h1>
        <Link className="button secondary" to="/practice">
          回到题库
        </Link>
      </div>
    );
  }
  const visible = practiceQuestions.filter(
    (question) =>
      (language === "all" || question.trackId === language) &&
      (kind === "all" || question.kind === kind) &&
      (level === "all" || question.level === level) &&
      `${getTrack(question.trackId)?.name} ${question.title} ${question.prompt}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const finished = practiceQuestions.filter(
    (question) =>
      store.data.practice?.[question.id]?.checked.length ===
      question.rubric.length,
  ).length;
  return (
    <>
      <div className={app.pageHeading}>
        <div className={app.eyebrow}>DEGREE → INTERNSHIP</div>
        <h1>
          把知识，练成能交付的能力<span className={app.titleDot}>.</span>
        </h1>
        <p>先解释 theory，再调试代码，最后用测试与工程判断证明你的实现。</p>
      </div>
      <div className={styles.bankOverview}>
        <div>
          <GraduationCap size={22} />
          <strong>
            36<span>道深度训练</span>
          </strong>
        </div>
        <div>
          <span className={styles.overviewNumber}>48</span>
          <span>理论要点 · 12 条路线</span>
        </div>
        <div>
          <CheckCircle2 size={21} />
          <strong>
            {finished}
            <span>道自评完成</span>
          </strong>
        </div>
      </div>
      <div className={discovery.searchBar}>
        <div className={discovery.searchField}>
          <Search size={18} />
          <input
            aria-label="搜索进阶题库"
            placeholder="搜索异步、内存、事务、测试…"
            value={query}
            onChange={(e) => update("q", e.target.value)}
          />
        </div>
        <select
          aria-label="题库语言"
          value={language}
          onChange={(e) => update("language", e.target.value)}
        >
          <option value="all">全部语言</option>
          {tracks.map((track) => (
            <option key={track.id} value={track.id}>
              {track.name}
            </option>
          ))}
        </select>
        <select
          aria-label="题型"
          value={kind}
          onChange={(e) => update("kind", e.target.value)}
        >
          <option value="all">全部题型</option>
          {Object.entries(practiceKinds).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="训练层级"
          value={level}
          onChange={(e) => update("level", e.target.value)}
        >
          <option value="all">全部层级</option>
          <option>Degree</option>
          <option>Intern</option>
        </select>
      </div>
      <p className={styles.resultCount} aria-live="polite">
        {visible.length} 道匹配训练 · 每题 10 分 · 按评分要点自评
      </p>
      <MotionList activeKey={visible.map(item => item.id).join(",")} className={styles.questionGrid}>
        {visible.map((question) => {
          const track = getTrack(question.trackId)!;
          const record = store.data.practice?.[question.id];
          const score = question.rubric.reduce(
            (sum, item, index) =>
              sum + (record?.checked.includes(index) ? item.points : 0),
            0,
          );
          return (
            <Link
              className={styles.questionCard}
              key={question.id}
              to={`/practice/${question.id}${params.size ? "?" + params.toString() : ""}`}
            >
              <div className={styles.cardTop}>
                <TrackMark track={track} />
                <span>{track.name}</span>
                <span className={styles.level} data-level={question.level}>
                  {question.level}
                </span>
              </div>
              <span className={styles.kind}>
                {practiceKinds[question.kind]}
              </span>
              <h2>{question.title}</h2>
              <p>{question.prompt}</p>
              <div className={styles.cardFooter}>
                <span>
                  <Clock3 size={13} />
                  {question.minutes} 分钟
                </span>
                <span>
                  {record ? `自评 ${score}/10` : "开始训练"}
                  <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          );
        })}
      </MotionList>
      {!visible.length && (
        <div className={app.empty}>
          <Search size={30} />
          <h2>换一个训练方向试试</h2>
          <p>可按语言、层级或知识点寻找题目。</p>
          <button
            className="button secondary"
            onClick={() => setParams({}, { replace: true })}
          >
            清除题库筛选
          </button>
        </div>
      )}
      <p className={styles.bankNote}>
        Degree 侧重概念、推演与调试；Intern
        加入输入契约、错误处理、测试、复杂度与交付边界。自评与课堂自动判题分别记录。
      </p>
    </>
  );
}
function PracticeDetail({
  question,
  theme,
  back,
}: {
  question: PracticeQuestion;
  theme: string;
  back: string;
}) {
  const track = getTrack(question.trackId)!;
  const { guides, error: guideError, retry } = useReferenceGuides(track.id);
  const guide = guides?.practice[question.id];
  const theory = practiceTracks.find(
    (item) => item.trackId === track.id,
  )!.theory;
  const store = useStore(),
    record = store.data.practice?.[question.id];
  const code = record?.code ?? question.starter ?? "",
    answer = record?.answer ?? "",
    checked = record?.checked ?? [];
  const [result, setResult] = useState<RunResult | null>(null),
    [output, setOutput] = useState(""),
    [running, setRunning] = useState(false),
    [notice, setNotice] = useState(""),
    [focusRequest, setFocusRequest] = useState(0),
    [docked, setDocked] = useState(false);
  const runner = useRef<WorkerRunner | null>(null),
    generation = useRef(0),
    lastCode = useRef("");
  const assistant = useRef<AssistantHandle>(null),
    context = useRef<PlaygroundHandle>(null);
  const canRun =
    question.kind !== "theory" && ["python", "javascript"].includes(track.id);
  const score = question.rubric.reduce(
    (sum, item, index) => sum + (checked.includes(index) ? item.points : 0),
    0,
  );
  function stop() {
    generation.current++;
    runner.current?.stop();
    setRunning(false);
    setNotice("已停止，本题仍按评分要点自评。");
  }
  useEffect(
    () => () => {
      generation.current++;
      runner.current?.stop();
    },
    [],
  );
  useImperativeHandle(context, () => ({
    startExercise: () => setFocusRequest((value) => value + 1),
    getContext: () => ({
      code,
      stdin: question.stdin ?? "",
      output,
      error: result?.stderr ?? "",
      mode: `${practiceKinds[question.kind]} · 自评训练`,
      execution: running
        ? "仍在运行，输出可能不完整。"
        : result
          ? lastCode.current === code
            ? "来自当前代码的自测结果，不代表自动评分。"
            : "代码已修改，此输出来自上次运行。"
          : "尚无自测结果。",
    }),
  }));
  async function run() {
    stop();
    const token = generation.current;
    setOutput("");
    setResult(null);
    setNotice("");
    setRunning(true);
    lastCode.current = code;
    const adapter = new WorkerRunner(track.id as "python" | "javascript");
    runner.current = adapter;
    try {
      const value = await adapter.run(
        {
          code,
          stdin: question.stdin ?? "",
          baseURL: new URL(import.meta.env.BASE_URL, location.origin).href,
        },
        (text) => {
          if (token === generation.current) setOutput(text);
        },
      );
      if (token === generation.current) setResult(value);
    } catch (error) {
      if (token === generation.current) setNotice(String(error));
    } finally {
      if (token === generation.current) setRunning(false);
    }
  }
  const lesson: Lesson = {
    id: question.id,
    trackId: track.id,
    number: question.prerequisites[0],
    title: question.title,
    level: "进阶",
    terms: theory.map((item) => item.term),
    objectives: question.checks,
    explanation: [
      question.prompt,
      ...theory.map((item) => `${item.term}: ${item.explanation}`),
      `学习者当前作答：${answer.slice(0, 3000)}`,
    ],
    mistake: "请根据本题契约和评分要点判断，不要只检查程序是否报错。",
    code: question.starter ?? "",
    expected: question.expected ?? "",
    stdin: "",
    runtime: track.runtime,
    exercise: {
      prompt: question.prompt,
      starter: question.starter ?? "",
      solution: question.solution ?? "",
      expected: question.expected ?? "",
      stdin: "",
      hints: question.checks,
      explanation: question.answer.join("\n"),
    },
    quizzes: [],
    source: question.source,
  };
  return (
    <div className={`${styles.detail} ${docked ? styles.docked : ""}`}>
      <Link className={styles.backLink} to={back}>
        <ArrowLeft size={15} />
        回到题库
      </Link>
      <header className={styles.detailHeader}>
        <div>
          <TrackMark track={track} />
          <span>
            {track.name} / {practiceKinds[question.kind]}
          </span>
          <span className={styles.level} data-level={question.level}>
            {question.level}
          </span>
        </div>
        <h1>{question.title}</h1>
        <p>
          <Clock3 size={14} />
          {question.minutes} 分钟建议用时<span>自评 {score}/10</span>
          <small>
            {store.saveStatus === "saved"
              ? "已保存到本机"
              : store.saveStatus === "error"
                ? "暂未保存，请导出备份"
                : "保存中…"}
          </small>
        </p>
      </header>
      <div className={styles.detailGrid}>
        <div className={styles.reading} role="region" aria-label="进阶题任务与理论" tabIndex={0}>
          <section className={styles.paper}>
            <span className={styles.sectionLabel}>01 / 理解任务</span>
            <h2>这次要交付什么</h2>
            <p className={styles.prompt}>{question.prompt}</p>
            <h3>验收场景</h3>
            <ul>
              {question.checks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
            <div className={styles.prerequisites}>
              <span>关联课程</span>
              {question.prerequisites.map((number) => (
                <Link key={number} to={`/learn/${track.id}/${number}`}>
                  第 {number} 课
                </Link>
              ))}
            </div>
          </section>
          <section className={styles.paper}>
            <span className={styles.sectionLabel}>02 / 写下推理</span>
            <h2>先表达你的判断</h2>
            <label className={styles.answerLabel} htmlFor="practice-answer">
              实现思路、theory、失败原因与测试证据
            </label>
            <textarea
              id="practice-answer"
              aria-label="进阶题作答"
              value={answer}
              maxLength={200000}
              onChange={(e) =>
                store.practice(question.id, {
                  answer: e.target.value,
                  checked: [],
                })
              }
              placeholder="先写出输入与输出契约，再说明为什么这样实现，以及你验证过哪些边界。"
            />
            <small className={styles.saveHint}>
              {answer.length} 字 · 自动保存 · 修改作答或代码后需重新自评
            </small>
            <button
              className="button secondary"
              onClick={() =>
                assistant.current?.ask(
                  "请分析这道进阶题和我的当前作答，先给分层提示，不要直接贴完整答案。",
                )
              }
            >
              <Sparkles size={16} />问 AI 分析本题与作答
            </button>
            <p className={styles.contextHint}>
              提问会附带本题、theory 和当前作答；代码与输出可在助教中勾选预览。
            </p>
          </section>
          <section className={styles.paper}>
            <span className={styles.sectionLabel}>THEORY / 理论依据</span>
            <h2>把实现连回原理</h2>
            <dl className={styles.theory}>
              {theory.map((item) => (
                <div key={item.term}>
                  <dt>{item.term}</dt>
                  <dd>{item.explanation}</dd>
                </div>
              ))}
            </dl>
            <a
              className={app.inlineLink}
              href={question.source}
              target="_blank"
              rel="noreferrer"
            >
              阅读官方资料
              <ArrowRight size={14} />
            </a>
          </section>
          <details className={`${styles.paper} ${styles.reference}`}>
            <summary>
              参考解析与实现<span>完成自己的推理后，再对照</span>
            </summary>
            <div>
              {question.answer.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {question.solution && <>
                {guide ? <section aria-label="起始代码的问题解析"><h3>起始代码为什么不满足要求</h3><CodeWalkthrough code={question.starter!} steps={guide.starterWalkthrough} language={track.editor} /></section> : <ReferenceStatus error={guideError} retry={retry} />}
                <CodeBlock
                  code={question.solution}
                  language={track.editor}
                  label="进阶参考实现"
                />
                {guide && <section aria-label="进阶参考代码逐段解析"><h3>修复与实现逐段讲解</h3><CodeWalkthrough code={question.solution} steps={guide.solutionWalkthrough} language={track.editor} /><h3>跟着参考实现走一遍</h3><ol>{guide.trace.map((item, i) => <li key={i}>{item}</li>)}</ol></section>}
              </>}
              {question.expected && (
                <div className={styles.expected}>
                  <strong>验收参考</strong>
                  <pre>{question.expected}</pre>
                </div>
              )}
            </div>
          </details>
          <section className={styles.paper}>
            <span className={styles.sectionLabel}>03 / 用证据自评</span>
            <h2>逐项核对，记录掌握程度</h2>
            <p>
              每项需要能解释并展示证据。勾选记录为自评，不计入课程自动通过。
            </p>
            <fieldset className={styles.rubric}>
              <legend>本题评分要点</legend>
              {question.rubric.map((item, index) => (
                <label key={item.criterion}>
                  <input
                    type="checkbox"
                    checked={checked.includes(index)}
                    onChange={(e) =>
                      store.practice(question.id, {
                        checked: e.target.checked
                          ? [...checked, index]
                          : checked.filter((value) => value !== index),
                      })
                    }
                  />
                  <span>{item.criterion}</span>
                  <strong>{item.points} 分</strong>
                </label>
              ))}
            </fieldset>
            <div className={styles.score} aria-live="polite">
              <strong>
                {score}
                <small> / 10</small>
              </strong>
              <span>
                {score === 10
                  ? "已完成本题自评，试着向他人解释你的方案。"
                  : "继续补齐未验证的要点。"}
              </span>
            </div>
          </section>
        </div>
        <aside className={styles.practiceAside} aria-label="进阶题实现与自测">
          {question.starter ? (
            <section className={styles.codeCard}>
              <header>
                <h2>实现与自测</h2>
                <span>
                  {canRun
                    ? "浏览器真实运行 · 自评"
                    : "本地运行 / 场景验收 · 自评"}
                </span>
              </header>
              <Suspense fallback={<p>正在准备代码编辑器…</p>}>
                <Editor
                  value={code}
                  onChange={(value) =>
                    store.practice(question.id, { code: value, checked: [] })
                  }
                  language={track.editor}
                  theme={theme}
                  label="进阶代码编辑器"
                  focusRequest={focusRequest}
                />
              </Suspense>
              <div className={styles.codeActions}>
                <button
                  className="button secondary small"
                  onClick={() =>
                    download(
                      (
                        {
                          java: "Main.java",
                          rust: "main.rs",
                          csharp: "Program.cs",
                          vb: "Program.vb",
                        } as Record<string, string>
                      )[track.id] ?? `practice.${track.extension}`,
                      code,
                    )
                  }
                >
                  <Download size={14} />
                  下载代码
                </button>
                {canRun && (
                  <>
                    <button
                      className="button secondary small"
                      onClick={stop}
                      disabled={!running}
                    >
                      <Square size={12} />
                      停止
                    </button>
                    <button
                      className="button small"
                      onClick={run}
                      disabled={running}
                    >
                      <Play size={13} />
                      {running ? "运行中…" : "运行自测"}
                    </button>
                  </>
                )}
              </div>
              {canRun ? (
                <div
                  className={styles.runOutput}
                  role="log"
                  aria-label="进阶自测输出"
                  aria-live="polite"
                >
                  {running && !output && <p>正在准备运行环境…</p>}
                  {result && lastCode.current !== code && (
                    <p>代码已修改，以下为上次自测结果。</p>
                  )}
                  {output && <pre>{output}</pre>}
                  {result?.stderr && (
                    <pre className={styles.runError}>{result.stderr}</pre>
                  )}
                  {!output && !running && !result && (
                    <p>运行你的代码，再按验收场景与评分要点核对。</p>
                  )}
                  {notice && <p>{notice}</p>}
                  <small>成功退出不代表满足全部题目要求。</small>
                </div>
              ) : (
                <div className={styles.localGuide}>
                  <p>
                    {track.id === "three"
                      ? "调试题可复制到第 9 课场景工作台；工程题在普通 Vite + Three.js 页面运行，为 canvas 提供明确的 CSS 宽高。"
                      : track.setup}
                  </p>
                  <Link
                    to={`/learn/${track.id}/${track.id === "three" ? 9 : question.prerequisites[0]}`}
                  >
                    打开关联学习工作台
                    <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </section>
          ) : (
            <section className={styles.theoryTip}>
              <GraduationCap size={30} />
              <h2>能解释，才算理解</h2>
              <p>
                先推演结果，再说明机制与反例。用你自己的话写出契约、适用范围和失败条件。
              </p>
              <p>参考答案侧重关键论点，不要求逐字一致。</p>
            </section>
          )}
        </aside>
      </div>
      <LessonAssistant
        ref={assistant}
        lesson={lesson}
        track={track}
        playground={context}
        contextLabel={`进阶题库 · ${question.title}`}
        onDockChange={setDocked}
      />
    </div>
  );
}
