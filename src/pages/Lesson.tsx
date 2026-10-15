import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  List,
  NotebookPen,
  Sparkles,
  X,
} from "lucide-react";
import { getTrack } from "../content/catalog";
import { CodeBlock, CourseStatus, useCourse } from "../components/common";
import { Playground } from "../components/Playground";
import { useStore } from "../store/Store";
import type { LearningTrack, Lesson, Course } from "../content/types";
import { usePresence } from "../components/motion";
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
  const directoryButton = useRef<HTMLButtonElement>(null);
  const directory = useRef<HTMLElement>(null);
  const drawerVisible = usePresence(drawer);
  const completed = course.lessons.filter(
    (item) => store.data.lessons[item.id]?.completion,
  ).length;
  useEffect(() => {
    if (!drawer) return;
    const trigger = directoryButton.current;
    directory.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawer(false);
      if (event.key !== "Tab") return;
      const controls =
        directory.current?.querySelectorAll<HTMLElement>("button, a[href]");
      if (!controls?.length) return;
      const first = controls[0],
        last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [drawer]);
  return (
    <div className={styles.lessonShell}>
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
      <div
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
            role="tab"
            aria-selected={tab === name}
            aria-controls={name === "讲解" ? "lesson-reading" : "lesson-code"}
            tabIndex={tab === name ? 0 : -1}
            key={name}
            onClick={() => setTab(name)}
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
              setTab(names[next]);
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
      </div>
      <div
        className={styles.workbenchGrid}
        style={{ "--read-ratio": `${ratio}%` } as CSSProperties}
      >
        <article
          id="lesson-reading"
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
          <h2 className={styles.sectionHeading}>
            <span>01</span>先理解，再动手
            <BookOpen size={17} />
          </h2>
          {lesson.explanation.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
          <CodeBlock code={lesson.code} />
          <div className={styles.pitfall}>
            <strong>常见误区</strong>
            <p>“{lesson.mistake}”</p>
            <p>{lesson.explanation[0]}</p>
          </div>
          <section className={styles.exercise}>
            <span className={styles.eyebrow}>YOUR TURN</span>
            <h2>动手练习</h2>
            <p>{lesson.exercise.prompt}</p>
            <p className={styles.muted}>
              在代码区选择「动手练习」，写下你的实现。
              {["python", "javascript"].includes(lesson.runtime)
                ? "运行结果与预期输出一致时记录为自动通过。"
                : "完成运行后按验收要求自评。"}
            </p>
            <button
              className="button secondary small"
              disabled={hint >= lesson.exercise.hints.length}
              onClick={() =>
                setHint(Math.min(hint + 1, lesson.exercise.hints.length))
              }
            >
              查看提示 {hint}/{lesson.exercise.hints.length}
            </button>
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
                <CodeBlock code={lesson.exercise.solution} label="参考实现" />
                <p>{lesson.exercise.explanation}</p>
              </div>
            </details>
          </section>
          <section className={styles.quiz}>
            <span className={styles.eyebrow}>CHECK YOUR UNDERSTANDING</span>
            <h2>理解检查</h2>
            {lesson.quizzes.map((quiz, i) => (
              <div key={quiz.id} className={styles.quizQuestion}>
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
              </div>
            ))}
          </section>
          <section className={styles.notes}>
            <h2>
              <NotebookPen size={19} />
              用自己的话记下来
            </h2>
            <textarea
              aria-label="课程笔记"
              placeholder="什么让你恍然大悟？哪里还需要再试一次？"
              value={record?.notes ?? ""}
              onChange={(e) =>
                store.lesson(lesson.id, { notes: e.target.value })
              }
            />
            <small>自动保存在此浏览器 · 可在「我的收藏与笔记」查看</small>
          </section>
          <div className={styles.lessonEnd}>
            <button
              className="button secondary"
              onClick={() => {
                store.lesson(lesson.id, {
                  completion:
                    record?.completion === "passed" ? "passed" : "self",
                });
                setNotice("已记录课程完成状态。");
              }}
            >
              <CheckCircle2 size={16} />
              {record?.completion ? "已完成此课" : "标记为自评完成"}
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
          <input
            aria-label="调整阅读区宽度"
            title="调整阅读区宽度"
            type="range"
            min="35"
            max="65"
            value={ratio}
            onChange={(e) => setRatio(Number(e.target.value))}
          />
        </div>
        <div
          id="lesson-code"
          className={`${styles.codeColumn} ${tab === "讲解" ? styles.hideMobile : ""}`}
        >
          <Playground
            lesson={lesson}
            track={track}
            theme={theme}
            view={tab === "结果" ? "result" : "code"}
          />
        </div>
      </div>
    </div>
  );
}
