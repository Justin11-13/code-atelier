import { useLanguage } from "../language";
import { useState } from "react";
import { Link } from "react-router-dom";
import { MotionGroup, MotionList } from "../components/MotionSurface";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight,
  Eye, EyeOff, PencilLine, ShieldCheck,
} from "lucide-react";
import { tracks, getTrack } from "../content/catalog";
import { CourseStatus, TrackCard, useCourse } from "../components/common";
import { useStore } from "../store/Store";
import styles from "../styles/App.module.css";
import type { Lesson } from "../content/types";
import desk from "../styles/StudyDesk.module.css";

function Recall({ lessons, start, language }: { lessons: Lesson[]; start: number; language: string }) {
  const { read, tr } = useLanguage();
  const [index, setIndex] = useState(start);
  const [shown, setShown] = useState(false);
  const lesson = lessons[index];
  function move(delta: number) {
    setIndex(current => (current + delta + lessons.length) % lessons.length);
    setShown(false);
  }
  return (
    <section className={desk.sheet} aria-label={tr("随堂练习")}>
      <div className={desk.sheetTop}>
        <h2><PencilLine size={19} /> {tr("随堂练习")}</h2>
        <div className={desk.pager}>
          <button aria-label={tr("上一题")} onClick={() => move(-1)}><ChevronLeft size={17} /></button>
          <span>{index + 1} / {lessons.length}</span>
          <button aria-label={tr("下一题")} onClick={() => move(1)}><ChevronRight size={17} /></button>
        </div>
      </div>
      <div className={desk.question} aria-live="polite">
        <p>{language} · {tr("第 {0} 课", lesson.number)}</p>
        <h3>{shown ? tr("运行结果") : lesson.runtime === "dom" || lesson.runtime === "three" ? tr("运行后会看到什么？") : tr("这段代码会输出什么？")}</h3>
        <div className={desk.sample} key={lesson.id + String(shown)} tabIndex={0}>
          <pre>{shown ? lesson.expected || tr("没有输出") : lesson.code}</pre>
          {shown && <p>{read(lesson.explanation[0])}</p>}
          {!shown && lesson.stdin && <p>{tr("输入")} {lesson.stdin}</p>}
        </div>
      </div>
      <div className={desk.sheetBottom}>
        <button onClick={() => setShown(!shown)} aria-expanded={shown}>
          {shown ? <EyeOff size={16} /> : <Eye size={16} />}{shown ? tr("返回题目") : tr("查看答案")}
        </button>
        <Link to={`/learn/${lesson.trackId}/${lesson.number}`}>{tr("去试一试")} <ArrowUpRight size={15} /></Link>
      </div>
    </section>
  );
}

export function HomePage() {
  const { locale, read, tr } = useLanguage();
  const { data } = useStore();
  const records = Object.entries(data.lessons);
  const active = [...records].sort(
    (a, b) => b[1].updatedAt - a[1].updatedAt,
  )[0];
  const activeId = active?.[0] ?? "python-01";
  const lastDash = activeId.lastIndexOf("-");
  const track = getTrack(activeId.slice(0, lastDash))!;
  const number = Number(activeId.slice(lastDash + 1));
  const { course, error } = useCourse(track.id);
  const unfinished = course?.lessons.filter(
    (lesson) => !data.lessons[lesson.id]?.completion,
  );
  const next = active?.[1].completion
    ? (unfinished?.find((lesson) => lesson.number > number)?.number ??
      unfinished?.[0]?.number ??
      number)
    : number;
  const project =
    course && unfinished?.length === 0
      ? (course.projects.find((item) => !data.projects[item.id]?.complete) ??
        course.projects[0])
      : undefined;
  const continueURL = project
    ? `/projects/${track.id}/${project.id}`
    : `/learn/${track.id}/${next}`;
  const [tab, setTab] = useState<"priority" | "all">("priority");
  const completed = records.filter(([, r]) => r.completion).length;
  const lessons = course?.lessons ?? [];
  const position = lessons.findIndex(item => item.number === next);
  const lesson = lessons[position];
  const done = lessons.filter(item => data.lessons[item.id]?.completion).length;
  const date = new Date().toLocaleDateString(locale, { month: "long", day: "numeric", weekday: "long" });
  const first = Math.max(0, Math.min(position, lessons.length - 3));
  return (
    <div className={desk.home}>
      <header className={desk.heading}>
        <h1>{tr("我的学习")}</h1>
        <span><CalendarDays size={16} />{date}</span>
        <Link to="/courses">{tr("探索所有课程")} <ArrowUpRight size={16} /></Link>
      </header>
      {course && lesson ? <>
        <div className={desk.workspace}>
          <section className={desk.board}>
            <img src="/atelier-terminal.svg" alt="" />
            <div className={desk.copy}>
              <div className={desk.kicker}><BookOpen size={19} />{track.name}<span>/</span>{project ? tr("实战项目") : tr("第 {0} 课 · {1}", next, tr(lesson.level))}</div>
              <h2>{read(project?.title ?? lesson.title)}</h2>
              <p>{read(project?.description ?? lesson.explanation[0])}</p>
              <Link className={desk.start} to={continueURL}>
                {project ? data.projects[project.id]?.complete ? tr("回顾项目") : tr("开始项目") : active ? tr("继续学习") : tr("开始第一课")}
                <ArrowRight size={18} />
              </Link>
            </div>
            <div className={desk.progress}>
              <div><span>{track.name} {tr("学习进度")}</span><span>{done} / {lessons.length} {tr("节课程")}</span></div>
              <div role="progressbar" aria-label={tr("当前路线进度")} aria-valuenow={done} aria-valuemin={0} aria-valuemax={lessons.length}>
                {lessons.map(item => <i key={item.id} data-state={data.lessons[item.id]?.completion ? "done" : item === lesson ? "current" : ""} />)}
              </div>
            </div>
          </section>
          <Recall key={lesson.id} lessons={lessons} start={position} language={track.name} />
        </div>
        <section className={desk.sequence} aria-label={tr("课程安排")}>
          {lessons.slice(first, first + 3).map(item => {
            const complete = data.lessons[item.id]?.completion;
            return <Link key={item.id} to={`/learn/${track.id}/${item.number}`} aria-current={item === lesson && !project ? "step" : undefined}>
              <span className={desk.number}>{complete ? <Check size={19} /> : String(item.number).padStart(2, "0")}</span>
              <div><small>{complete ? tr("已完成") : item === lesson ? tr("当前课程") : item.number < next ? tr("回顾") : item.number === next + 1 ? tr("下一课") : tr("预习")}</small>
                <strong>{read(item.title)}</strong></div>
              <ChevronRight size={18} />
            </Link>;
          })}
        </section>
      </> : <CourseStatus error={error} />}
      <section>
        <div className={styles.sectionTitle}>
          <h2>{tr("学习路线")}</h2>
          <span className={desk.total}>{tr("已完成")} {completed} {tr("节课程")}</span>
        </div>
        <div className={styles.filterTabs}>
          <MotionGroup activeKey={tab} className={styles.segmentedControl} role="group" aria-label={tr("学习路线范围")}>
            <button
              className={tab === "priority" ? styles.activeFilter : ""}
              aria-pressed={tab === "priority"}
              onClick={() => setTab("priority")}
            >
              {tr("优先学习")}
            </button>
            <button
              className={tab === "all" ? styles.activeFilter : ""}
              aria-pressed={tab === "all"}
              onClick={() => setTab("all")}
            >
              {tr("全部路线")} <span>{tracks.length}</span>
            </button>
          </MotionGroup>
          <span className={styles.filterNote}>
            {tr("每条路线包含基础课、进阶课和实战项目")}
          </span>
        </div>
        <MotionList activeKey={tab} className={styles.trackGrid}>
          {(tab === "priority" ? tracks.filter((t) => t.priority) : tracks).map(
            (track) => (
              <TrackCard key={track.id} track={track} />
            ),
          )}
        </MotionList>
      </section>
      <section className={styles.bottomNote}>
        <ShieldCheck size={25} />
        <div>
          <h3>{tr("学习数据备份")}</h3>
          <p>{tr("草稿、笔记与进度保存在本机。换设备前，记得导出备份。")}</p>
        </div>
        <Link to="/settings">
          {tr("管理学习数据")}
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}
