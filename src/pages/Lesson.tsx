import { useCallback, useRef, useState, type CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Code2,
  ChevronDown,
  ExternalLink,
  List,
  NotebookPen,
  Sparkles,
  X,
} from "lucide-react";
import { getTrack } from "../content/catalog";
import { CodeBlock, CourseStatus, useCourse } from "../components/common";
import { Playground, type PlaygroundHandle } from "../components/Playground";
import { useDialogFocus } from "../components/useDialogFocus";
import {
  LessonAssistant,
  type AssistantHandle,
} from "../components/LessonAssistant";
import { useStore } from "../store/Store";
import type { LearningTrack, Lesson, Course } from "../content/types";
import { usePresence } from "../components/motion";
import { MotionGroup } from "../components/MotionSurface";
import { LessonSectionNav } from "../components/LessonSectionNav";
import { LessonTeaching } from "../components/LessonTeaching";
import { CodeWalkthrough } from "../components/CodeWalkthrough";
import { exerciseWalkthrough } from "../content/walkthrough";
import styles from "../styles/Lesson.module.css";
export function LessonPage({ theme }: { theme: string }) {
  const { trackId = "", lessonNumber = "1" } = useParams();
  const track = getTrack(trackId);
  const { course, error } = useCourse(trackId);
  const number = Number(lessonNumber);
  if (!track) return <CourseStatus error="学习路线不存在。" />;
  if (!course) return <CourseStatus error={error} />;
  const lesson = course.lessons[number - 1];
  if (!lesson) return <CourseStatus error="课程编号必须是 1 到 24。" />;
  return (
    <LessonWorkbench
      key={lesson.id}
      track={track}
      course={course}
      lesson={lesson}
      theme={theme}
    />
  );
}
function LessonWorkbench({
  lesson,
  track,
  course,
  theme,
}: {
  lesson: Lesson;
  track: LearningTrack;
  course: Course;
  theme: string;
}) {
  const store = useStore();
  const record = store.data.lessons[lesson.id];
  const [drawer, setDrawer] = useState(false);
  const [tab, setTab] = useState("讲解");
  const [ratio, setRatio] = useState(51);
  const [hint, setHint] = useState(0);
  const [notice, setNotice] = useState("");
  const [assistantDocked, setAssistantDocked] = useState(false);
  const [readingSize, setReadingSize] = useState(() => {
    try {
      const saved = Number(localStorage.getItem("atelier-reading-size"));
      return Number.isInteger(saved) && saved >= 14 && saved <= 20 ? saved : 16;
    } catch {
      return 16;
    }
  });
  const directoryButton = useRef<HTMLButtonElement>(null);
  const directory = useRef<HTMLElement>(null);
  const playground = useRef<PlaygroundHandle>(null);
  const assistant = useRef<AssistantHandle>(null);
  const grid = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    pointer: number;
    x: number;
    ratio: number;
    width: number;
  } | null>(null);
  const drawerVisible = usePresence(drawer);
  const completed = course.lessons.filter(
    (item) => store.data.lessons[item.id]?.completion,
  ).length;
  const closeDirectory = useCallback(() => setDrawer(false), []);
  useDialogFocus(drawer, directory, directoryButton, closeDirectory);
  const answered = lesson.quizzes.filter(
    (quiz) => record?.quiz?.[quiz.id] !== undefined,
  ).length;
  const correct = lesson.quizzes.filter(
    (quiz) => record?.quiz?.[quiz.id] === quiz.correct,
  ).length;
  function selectTab(name: string) {
    setTab(name);
    requestAnimationFrame(() =>
      grid.current?.scrollIntoView({ block: "start", behavior: "instant" }),
    );
  }
  return (
    <div
      className={`${styles.lessonShell} ${assistantDocked ? styles.assistantDocked : ""}`}
      style={{ "--reading-size": `${readingSize}px` } as CSSProperties}
    >
      <header className={styles.lessonToolbar}>
        <button
          ref={directoryButton}
          className="button secondary small"
          aria-expanded={drawer}
          aria-controls="course-directory"
          onClick={() => setDrawer(true)}
        >
          <List size={16} />
          课程目录
        </button>
        <Link to={`/tracks/${track.id}`}>
          <span className={styles.languageIcon}>{track.short}</span>
          {track.name}
          <ChevronDown size={14} />
        </Link>
        <span className={styles.toolbarCount}>
          {String(lesson.number).padStart(2, "0")} / 24
        </span>
        <span className={styles.progressLabel}>{completed} 节已完成</span>
        <button
          className={`${styles.bookmark} iconButton`}
          aria-label={record?.bookmarked ? "取消收藏" : "收藏课程"}
          aria-pressed={!!record?.bookmarked}
          onClick={() =>
            store.lesson(lesson.id, { bookmarked: !record?.bookmarked })
          }
        >
          <Bookmark
            size={18}
            fill={record?.bookmarked ? "currentColor" : "none"}
          />
        </button>
        {record?.completion && (
          <span className={styles.completionBadge}>
            <CheckCircle2 size={14} />
            {record.completion === "passed" ? "自动通过" : "自评完成"}
          </span>
        )}
      </header>
      {drawerVisible && (
        <>
          <button
            data-closing={!drawer}
            inert={!drawer}
            aria-hidden={!drawer}
            tabIndex={-1}
            className={styles.backdrop}
            aria-label="关闭课程目录"
            onClick={() => setDrawer(false)}
          />
          <aside
            ref={directory}
            id="course-directory"
            className={styles.courseDrawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="directory-title"
            data-closing={!drawer}
            aria-hidden={!drawer}
            inert={!drawer}
          >
            <div>
              <h2 id="directory-title">{track.name} 课程目录</h2>
              <button
                data-dialog-close
                className="iconButton"
                aria-label="关闭课程目录"
                onClick={() => setDrawer(false)}
              >
                <X size={18} />
              </button>
            </div>
            {course.lessons.map((l) => (
              <Link
                className={l.id === lesson.id ? styles.currentLesson : ""}
                aria-current={l.id === lesson.id ? "page" : undefined}
                key={l.id}
                to={`/learn/${track.id}/${l.number}`}
              >
                <span>{String(l.number).padStart(2, "0")}</span>
                {l.title}
                {store.data.lessons[l.id]?.completion && (
                  <CheckCircle2 size={13} />
                )}
              </Link>
            ))}
          </aside>
        </>
      )}
      <MotionGroup activeKey={tab}
        className={styles.mobileTabs}
        role="tablist"
        aria-label="学习区域"
        style={
          {
            "--tab-index": ["讲解", "代码", "结果"].indexOf(tab),
          } as CSSProperties
        }
      >
        {["讲解", "代码", "结果"].map((name) => (
          <button
            id={`lesson-tab-${name}`}
            role="tab"
            aria-selected={tab === name}
            aria-controls={name === "讲解" ? "lesson-reading" : "lesson-code"}
            tabIndex={tab === name ? 0 : -1}
            key={name}
            onClick={() => selectTab(name)}
            onKeyDown={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              const names = ["讲解", "代码", "结果"];
              const current = names.indexOf(name);
              const next =
                event.key === "ArrowRight"
                  ? (current + 1) % 3
                  : event.key === "ArrowLeft"
                    ? (current + 2) % 3
                    : event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? 2
                        : -1;
              if (next < 0) return;
              event.preventDefault();
              selectTab(names[next]);
              const buttons =
                event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                  "button",
                );
              buttons?.[next]?.focus();
            }}
          >
            {name}
          </button>
        ))}
      </MotionGroup>
      <div
        ref={grid}
        className={styles.workbenchGrid}
        style={{ "--read-ratio": `${ratio}%` } as CSSProperties}
      >
        <article
          id="lesson-reading"
          role="tabpanel"
          aria-labelledby="lesson-tab-讲解"
          tabIndex={0}
          className={`${styles.lessonArticle} ${tab !== "讲解" ? styles.hideMobile : ""}`}
        >
          <div className={styles.lessonHero}>
            <div className={styles.lessonArticleTop}>
              <span className={styles.eyebrow}>
                LESSON {String(lesson.number).padStart(2, "0")} / {lesson.level}
              </span>
              <span>
                <span className={styles.liveDot} />
                {track.runtime === "local" ? "本地实战" : "互动课程"}
              </span>
            </div>
            <h1>{lesson.title}</h1>
            <p className={styles.lessonSubtitle}>
              理解一个概念，再亲手让它发生。
            </p>
            <div className={styles.termTags}>
              {lesson.terms.map((term) => (
                <span key={term}>{term}</span>
              ))}
            </div>
          </div>
          <LessonSectionNav
            size={readingSize}
            onSizeChange={(size) => {
              setReadingSize(size);
              try {
                localStorage.setItem("atelier-reading-size", String(size));
              } catch {
                /* Reading controls remain usable without preference storage. */
              }
            }}
          />
          <div className={styles.objectives}>
            <strong>
              <Sparkles size={16} />
              这一课，你会学到
            </strong>
            <ul>
              {lesson.objectives.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <h2
            id="lesson-concept"
            tabIndex={-1}
            className={styles.sectionHeading}
          >
            <span>01</span>从完整代码开始
            <BookOpen size={17} />
          </h2>
          <LessonTeaching lesson={lesson} track={track} />
          <div className={styles.pitfall}>
            <strong>常见误区</strong>
            <p>“{lesson.mistake}”</p>
            <p>{lesson.explanation[0]}</p>
          </div>
          <section
            id="lesson-exercise"
            tabIndex={-1}
            className={styles.exercise}
          >
            <span className={styles.eyebrow}>YOUR TURN</span>
            <h2>动手练习</h2>
            <p>{lesson.exercise.prompt}</p>
            <p className={styles.muted}>
              修改代码，写下你的实现。
              {["python", "javascript"].includes(lesson.runtime)
                ? "运行结果与预期输出一致时记录为自动通过。"
                : "完成运行后按验收要求自评。"}
            </p>
            <button
              className="button small"
              onClick={() => {
                setTab("代码");
                playground.current?.startExercise();
              }}
            >
              <Code2 size={15} />
              开始这道练习
              <ArrowRight size={14} />
            </button>
            <div className={styles.exerciseHelp}>
              <button
                className="button secondary small"
                disabled={hint >= lesson.exercise.hints.length}
                onClick={() =>
                  setHint(Math.min(hint + 1, lesson.exercise.hints.length))
                }
              >
                查看提示 {hint}/{lesson.exercise.hints.length}
              </button>
            </div>
            {lesson.exercise.hints.slice(0, hint).map((x, i) => (
              <p className={styles.hint} key={i}>
                <strong>提示 {i + 1}</strong> {x}
              </p>
            ))}
            <details className={styles.solution}>
              <summary className={styles.solutionToggle}>
                参考实现与解析 <ChevronDown size={15} />
              </summary>
              <div className={styles.solutionContent}>
                <CodeBlock
                  code={lesson.exercise.solution}
                  label="参考实现"
                  language={track.editor}
                />
                <p>{lesson.exercise.explanation}</p>
                {lesson.guide && <CodeWalkthrough code={lesson.exercise.solution} language={track.editor} steps={exerciseWalkthrough(lesson)} />}
              </div>
            </details>
          </section>
          <section id="lesson-quiz" tabIndex={-1} className={styles.quiz}>
            <span className={styles.eyebrow}>CHECK YOUR UNDERSTANDING</span>
            <h2>
              理解检查{" "}
              <small className={styles.quizProgress}>
                {answered} / {lesson.quizzes.length} 已答
              </small>
            </h2>
            <p className={styles.muted}>
              从结果、原理到应用，完成 5
              题检查理解。答错可以重选，也可以直接问助教。
            </p>
            <p className={styles.muted}>
              <Link
                className={styles.exerciseHelp}
                to={`/practice?language=${track.id}`}
              >
                继续 Degree / Intern 题库与 theory →
              </Link>
            </p>
            <div className={styles.quizOverview}>
              <div
                aria-label={`理解检查进度：已答 ${answered} 题，正确 ${correct} 题`}
                className={styles.quizDots}
              >
                {lesson.quizzes.map((quiz, index) => (
                  <a
                    key={quiz.id}
                    href={`#${quiz.id}`}
                    data-state={
                      record?.quiz?.[quiz.id] === undefined
                        ? "pending"
                        : record.quiz[quiz.id] === quiz.correct
                          ? "correct"
                          : "retry"
                    }
                    aria-label={`第 ${index + 1} 题：${record?.quiz?.[quiz.id] === undefined ? "未作答" : record.quiz[quiz.id] === quiz.correct ? "已掌握" : "需要巩固"}`}
                    onClick={(event) => {
                      event.preventDefault();
                      const target = document.getElementById(quiz.id);
                      target?.focus({ preventScroll: true });
                      target?.scrollIntoView({
                        block: "start",
                        behavior: matchMedia("(prefers-reduced-motion: reduce)")
                          .matches
                          ? "instant"
                          : "smooth",
                      });
                    }}
                  >
                    {record?.quiz?.[quiz.id] === quiz.correct ? (
                      <CheckCircle2 size={15} />
                    ) : (
                      index + 1
                    )}
                  </a>
                ))}
              </div>
              <span aria-live="polite">
                {correct === 5
                  ? "全部掌握，继续保持。"
                  : `已掌握 ${correct} / 5`}
              </span>
            </div>
            {lesson.quizzes.map((quiz, i) => (
              <div
                id={quiz.id}
                tabIndex={-1}
                key={quiz.id}
                className={styles.quizQuestion}
              >
                <h3>
                  {i + 1}. {quiz.prompt}
                </h3>
                {quiz.choices.map((choice, index) => {
                  const selected = record?.quiz?.[quiz.id] === index;
                  return (
                    <div key={index}>
                      <button
                        aria-pressed={selected}
                        className={`${styles.quizChoice} ${selected ? (index === quiz.correct ? styles.correctChoice : styles.wrongChoice) : ""}`}
                        onClick={() =>
                          store.lesson(lesson.id, {
                            quiz: { ...record?.quiz, [quiz.id]: index },
                          })
                        }
                      >
                        <span>{String.fromCharCode(65 + index)}</span>
                        <pre>{choice.text}</pre>
                        {selected &&
                          (index === quiz.correct ? (
                            <CheckCircle2 size={17} />
                          ) : (
                            <X size={17} />
                          ))}
                      </button>
                      {selected && (
                        <p className={styles.quizExplanation}>
                          {choice.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
                <button
                  className={`button secondary small ${styles.askQuiz}`}
                  onClick={() =>
                    assistant.current?.ask(
                      `${quiz.prompt}\n${quiz.choices.map((choice, index) => `${String.fromCharCode(65 + index)}. ${choice.text}`).join("\n")}\n我的选择：${record?.quiz?.[quiz.id] === undefined ? "还没选择" : String.fromCharCode(65 + record.quiz[quiz.id])}`,
                    )
                  }
                >
                  <Sparkles size={13} />
                  这题问 AI
                </button>
              </div>
            ))}
          </section>
          <section id="lesson-notes" tabIndex={-1} className={styles.notes}>
            <h2>
              <NotebookPen size={19} />
              用自己的话记下来
            </h2>
            <textarea
              aria-label="课程笔记"
              placeholder="什么让你恍然大悟？哪里还需要再试一次？"
              value={record?.notes ?? ""}
              maxLength={200000}
              onChange={(e) =>
                store.lesson(lesson.id, { notes: e.target.value })
              }
            />
            <small>
              {store.saveStatus === "error"
                ? "暂未保存，请先导出学习数据备份。"
                : store.saveStatus === "saving"
                  ? "正在保存笔记…"
                  : `已保存在本机 · ${(record?.notes ?? "").length} 字 · 可在「我的收藏与笔记」查看`}
            </small>
          </section>
          <div className={styles.lessonEnd}>
            <button
              className="button secondary"
              aria-pressed={!!record?.completion}
              disabled={record?.completion === "passed"}
              onClick={() => {
                store.lesson(lesson.id, {
                  completion:
                    record?.completion === "self" ? undefined : "self",
                });
                setNotice(
                  record?.completion === "self"
                    ? "已撤销自评完成，草稿和笔记会保留。"
                    : "已记录为自评完成，可再次点击撤销。",
                );
              }}
            >
              <CheckCircle2 size={16} />
              {record?.completion === "passed"
                ? "练习已自动通过"
                : record?.completion === "self"
                  ? "已自评完成 · 撤销"
                  : "标记为自评完成"}
            </button>
            <a href={lesson.source} target="_blank" rel="noreferrer">
              官方文档
              <ExternalLink size={14} />
            </a>
          </div>
          {notice && <p role="status">{notice}</p>}
          <nav className={styles.lessonPagination} aria-label="课程翻页">
            {lesson.number > 1 ? (
              <Link to={`/learn/${track.id}/${lesson.number - 1}`}>
                <ArrowLeft size={16} />
                上一课
              </Link>
            ) : (
              <span />
            )}
            {lesson.number < 24 ? (
              <Link to={`/learn/${track.id}/${lesson.number + 1}`}>
                下一课
                <ArrowRight size={16} />
              </Link>
            ) : (
              <Link to={`/projects/${track.id}/${course.projects[0].id}`}>
                进入项目实战
                <ArrowRight size={16} />
              </Link>
            )}
          </nav>
        </article>
        <div className={styles.columnResize}>
          <button
            type="button"
            role="separator"
            className={styles.resizeHandle}
            aria-label="调整阅读区宽度"
            title="左右拖动调整宽度；也可用方向键，Home / End"
            aria-orientation="vertical"
            aria-valuemin={35}
            aria-valuemax={65}
            aria-valuenow={ratio}
            aria-valuetext={`阅读区 ${ratio}%，代码区 ${100 - ratio}%`}
            onPointerDown={(event) => {
              if (event.button !== 0 || !grid.current) return;
              event.preventDefault();
              event.currentTarget.focus();
              event.currentTarget.setPointerCapture(event.pointerId);
              const style = getComputedStyle(grid.current);
              drag.current = {
                pointer: event.pointerId,
                x: event.clientX,
                ratio,
                width:
                  grid.current.clientWidth -
                  parseFloat(style.paddingLeft) -
                  parseFloat(style.paddingRight),
              };
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (!start || start.pointer !== event.pointerId) return;
              setRatio(
                Math.max(
                  35,
                  Math.min(
                    65,
                    Math.round(
                      start.ratio +
                        ((event.clientX - start.x) / start.width) * 100,
                    ),
                  ),
                ),
              );
            }}
            onPointerUp={(event) => {
              drag.current = null;
              if (event.currentTarget.hasPointerCapture(event.pointerId))
                event.currentTarget.releasePointerCapture(event.pointerId);
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 5 : 1;
              const next =
                event.key === "ArrowLeft"
                  ? ratio - step
                  : event.key === "ArrowRight"
                    ? ratio + step
                    : event.key === "Home"
                      ? 35
                      : event.key === "End"
                        ? 65
                        : null;
              if (next === null) return;
              event.preventDefault();
              setRatio(Math.max(35, Math.min(65, next)));
            }}
          />
        </div>
        <div
          id="lesson-code"
          role="tabpanel"
          aria-labelledby={`lesson-tab-${tab === "结果" ? "结果" : "代码"}`}
          className={`${styles.codeColumn} ${tab === "讲解" ? styles.hideMobile : ""}`}
        >
          <Playground
            ref={playground}
            onAsk={() =>
              assistant.current?.ask(
                "请帮我检查当前代码和运行结果，先定位问题并给出修改提示。",
              )
            }
            lesson={lesson}
            track={track}
            theme={theme}
            view={tab === "结果" ? "result" : "code"}
          />
        </div>
      </div>
      <LessonAssistant
        ref={assistant}
        lesson={lesson}
        track={track}
        playground={playground}
        onDockChange={setAssistantDocked}
      />
    </div>
  );
}
