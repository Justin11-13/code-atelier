import { useState } from "react";
import { Link } from "react-router-dom";
import { MotionGroup, MotionList } from "../components/MotionSurface";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Code2,
  Play,
  ShieldCheck,
} from "lucide-react";
import { tracks, getTrack } from "../content/catalog";
import { TrackCard, useCourse } from "../components/common";
import { useStore } from "../store/Store";
import styles from "../styles/App.module.css";
export function HomePage() {
  const { data } = useStore();
  const records = Object.entries(data.lessons);
  const active = [...records].sort(
    (a, b) => b[1].updatedAt - a[1].updatedAt,
  )[0];
  const activeId = active?.[0] ?? "python-01";
  const lastDash = activeId.lastIndexOf("-");
  const track = getTrack(activeId.slice(0, lastDash))!;
  const number = Number(activeId.slice(lastDash + 1));
  const { course } = useCourse(track.id);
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
  return (
    <>
      <section className={styles.pageIntro}>
        <div>
          <div className={styles.eyebrow}>为好奇心，留一点时间。</div>
          <h1>今天，学点新东西。</h1>
        </div>
        <Link to="/courses" className={styles.inlineLink}>
          探索所有课程 <ArrowUpRight size={17} />
        </Link>
      </section>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroKicker}>
            <span />
            你的编程之旅，从这里开始
          </span>
          <h2>
            小小一行代码。
            <br />
            <span>大大一个世界。</span>
          </h2>
          <p>
            读懂一个概念，试着写下它。
            <br />
            用自己的节奏，把想法一步步变成作品。
          </p>
          <Link className="button primaryHero" to={continueURL}>
            {active ? "继续我的学习" : "开始我的学习"}
            <ArrowRight size={17} />
          </Link>
          <div className={styles.heroFoot}>
            <span>
              <Check size={12} />
              无需账号
            </span>
            <span>
              <Check size={12} />
              本地保存
            </span>
            <span>
              <Check size={12} />
              动手实战
            </span>
          </div>
        </div>
        <div className={styles.heroVisual} aria-label="Python 学习示例">
          <div className={styles.heroCode}>
            <div className={styles.heroCodeTop}>
              <span>
                <i />
                <i />
                <i />
              </span>
              <small>hello_world.py</small>
              <span>Python</span>
            </div>
            <div className={styles.heroCodeBody}>
              <div>
                <em>1</em>
                <span className={styles.codeMuted}># 从一个小小的想法开始</span>
              </div>
              <div>
                <em>2</em>
                <span>
                  <b>def</b> <i>create</i>():
                </span>
              </div>
              <div>
                <em>3</em>
                <span>
                  &nbsp;&nbsp;&nbsp;&nbsp;<b>return</b> <q>Hello, world.</q>
                </span>
              </div>
              <div>
                <em>4</em>
              </div>
              <div>
                <em>5</em>
                <span>
                  <i>print</i>(create())
                </span>
              </div>
            </div>
            <div className={styles.heroConsole}>
              <span>
                <ChevronRight size={15} />
                Hello, world.
              </span>
              <small>
                <Check size={13} />
                示例输出
              </small>
            </div>
          </div>
          <div className={styles.floatingBottom}>
            <span className={styles.orbitIcon}>
              <Code2 size={22} />
            </span>
            <span>
              想法，正在发生。<small>Learn something. Make something.</small>
            </span>
          </div>
        </div>
      </section>
      <section className={styles.stats} aria-label="学习统计">
        {[
          ["12", "条学习路线"],
          ["288", "节系统课程"],
          ["24", "个实战项目"],
          [String(completed), "节已经完成"],
        ].map(([value, label]) => (
          <div className={styles.stat} key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>
      <section className={styles.continueCard}>
        <div className={styles.continueIcon}>
          <Play size={20} fill="currentColor" />
        </div>
        <div>
          <span className={styles.overline}>
            {active ? "接着上次的灵感" : "为你推荐的第一步"}
          </span>
          <h3>
            {project
              ? `用 ${track.name}，做一个作品。`
              : active
                ? `继续学习 ${track.name}`
                : "从 Python 开始，轻松一点。"}
          </h3>
          <p>
            {project?.title ??
              course?.lessons[next - 1]?.title ??
              "第一行代码与标准输出"}
            <span>·</span>
            {project
              ? project.guided
                ? "引导项目"
                : "独立项目"
              : `第 ${next} 课，共 24 课`}
          </p>
        </div>
        <Link className={styles.continueLink} to={continueURL}>
          <span>
            {project
              ? data.projects[project.id]?.complete
                ? "回顾项目"
                : "开始项目"
              : active
                ? "继续学习"
                : "打开第一课"}
          </span>
          <ArrowRight size={20} />
        </Link>
      </section>
      <section>
        <div className={styles.sectionTitle}>
          <div>
            <h2>下一站，随你喜欢。</h2>
            <p>一种语言，一种看世界的方式。</p>
          </div>
          <Link className={styles.inlineLink} to="/courses">
            全部路线 <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className={styles.filterTabs}>
          <MotionGroup activeKey={tab} className={styles.segmentedControl} role="group" aria-label="学习路线范围">
            <button
              className={tab === "priority" ? styles.activeFilter : ""}
              aria-pressed={tab === "priority"}
              onClick={() => setTab("priority")}
            >
              优先学习
            </button>
            <button
              className={tab === "all" ? styles.activeFilter : ""}
              aria-pressed={tab === "all"}
              onClick={() => setTab("all")}
            >
              全部路线 <span>12</span>
            </button>
          </MotionGroup>
          <span className={styles.filterNote}>
            基础、进阶，再到一个完整作品。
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
          <h3>你的每一步，都值得留下。</h3>
          <p>草稿、笔记与进度保存在本机。换设备前，记得导出备份。</p>
        </div>
        <Link to="/settings">
          管理学习数据
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </>
  );
}
