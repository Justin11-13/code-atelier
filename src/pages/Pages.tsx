import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  Download,
  Filter,
  FolderHeart,
  Layers3,
  Search,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { tracks, getTrack } from "../content/catalog";
import { loadCourse } from "../content/loader";
import type { Course, Lesson } from "../content/types";
import {
  CourseStatus,
  CodeBlock,
  download,
  TrackCard,
  TrackMark,
  useCourse,
} from "../components/common";
import { useStore } from "../store/Store";
import { validateData, type LearningData } from "../store/data";
import { comparisons } from "../content/comparisons";
import styles from "../styles/App.module.css";
export { HomePage } from "./Home";
export function CoursesPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const [level, setLevel] = useState("全部难度");
  const [language, setLanguage] = useState("all");
  const [all, setAll] = useState<Record<string, Course>>({});
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    Promise.all(
      tracks.map(async (t) => [t.id, await loadCourse(t.id)] as const),
    )
      .then((entries) => {
        if (alive) setAll(Object.fromEntries(entries));
      })
      .catch((e) => {
        if (alive) setError(String(e));
      });
    return () => {
      alive = false;
    };
  }, []);
  const selected = tracks.filter(
    (t) => language === "all" || language === t.id,
  );
  const results = selected.flatMap((t) =>
    (all[t.id]?.lessons ?? [])
      .filter(
        (l) =>
          (level === "全部难度" || l.level === level) &&
          (!query ||
            `${t.name} ${l.title} ${l.terms.join(" ")} ${l.explanation[0]}`
              .toLowerCase()
              .includes(query.toLowerCase())),
      )
      .map((l) => ({ track: t, lesson: l })),
  );
  const searching = Boolean(query) || level !== "全部难度";
  return (
    <>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>EXPLORE / 课程中心</div>
        <h1>
          找到适合你的学习路线<span className={styles.titleDot}>.</span>
        </h1>
        <p>系统学习一个语言，也可以从一个具体问题开始。</p>
      </div>
      <div className={styles.searchBar}>
        <Search size={19} />
        <input
          aria-label="搜索课程"
          placeholder="搜索语言、知识点或课程…"
          value={query}
          onChange={(e) =>
            setParams(e.target.value ? { q: e.target.value } : {})
          }
        />
        <Filter size={17} />
        <select
          aria-label="筛选语言"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="all">全部语言</option>
          {tracks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          aria-label="筛选难度"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
        >
          {["全部难度", "基础", "进阶"].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>
      {error && (
        <p role="alert">
          {error} <button onClick={() => location.reload()}>重新载入</button>
        </p>
      )}
      {searching ? (
        <>
          <p className={styles.resultCount}>
            {Object.keys(all).length === 0
              ? "正在载入搜索索引…"
              : `${results.length} 节匹配课程`}
          </p>
          <div className={styles.lessonList}>
            {results.map(({ track, lesson }) => (
              <Link key={lesson.id} to={`/learn/${track.id}/${lesson.number}`}>
                <TrackMark track={track} />
                <div>
                  <small>
                    {track.name} · {lesson.level} · 第 {lesson.number} 课
                  </small>
                  <h3>{lesson.title}</h3>
                  <p>{lesson.terms.join(" / ")}</p>
                </div>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
          {Object.keys(all).length > 0 && results.length === 0 && (
            <div className={styles.empty}>
              没有找到匹配课程，试试“函数”“异步”或一个语言名称。
            </div>
          )}
        </>
      ) : (
        <div className={styles.trackGrid}>
          {selected.map((t) => (
            <TrackCard key={t.id} track={t} />
          ))}
        </div>
      )}
      <p className={styles.sourceNote}>
        语言榜单固定采用{" "}
        <a
          href="https://www.tiobe.com/tiobe-index/"
          target="_blank"
          rel="noreferrer"
        >
          TIOBE 2026 年 10 月前十
        </a>
        ，另外加入 PHP 与 WebGL / Three.js 专题。榜单衡量热度，不代表学习顺序。
      </p>
    </>
  );
}
export function TrackPage() {
  const { trackId = "" } = useParams();
  const track = getTrack(trackId);
  const { course, error } = useCourse(trackId);
  const { data } = useStore();
  if (!track) return <CourseStatus error="这条学习路线不存在。" />;
  if (!course) return <CourseStatus error={error} />;
  const completed = course.lessons.filter(
    (l) => data.lessons[l.id]?.completion,
  ).length;
  const next =
    course.lessons.find((l) => !data.lessons[l.id]?.completion) ??
    course.lessons[0];
  return (
    <>
      <Link to="/courses" className={styles.backLink}>
        ← 全部学习路线
      </Link>
      <div className={styles.trackHeader}>
        <TrackMark track={track} large />
        <div>
          <div className={styles.eyebrow}>
            LEARNING PATH{" "}
            {track.rank ? `/ TIOBE #${track.rank}` : "/ 3D SPECIALIZATION"}
          </div>
          <h1>{track.name}</h1>
          <p>{track.description}</p>
        </div>
        <Link className="button" to={`/learn/${track.id}/${next.number}`}>
          开始学习
          <ArrowRight size={17} />
        </Link>
      </div>
      <div className={styles.pathSummary}>
        <span>
          <BookOpen size={17} />
          24 节课程
        </span>
        <span>
          <Code2 size={17} />2 个完整项目
        </span>
        <span>
          <CheckCircle2 size={17} />
          {completed} / 24 已完成
        </span>
        <span>
          {track.runtime === "local" ? "本地运行 · 自评" : "支持在线运行"}
        </span>
      </div>
      <details className={styles.setupBox}>
        <summary>运行环境与前置知识</summary>
        <p>{track.setup}</p>
        {track.prerequisites.length > 0 ? (
          <p>
            建议先学习：
            {track.prerequisites.map((id) => (
              <Link key={id} to={`/tracks/${id}`}>
                {getTrack(id)?.name}{" "}
              </Link>
            ))}
            ；所有课程仍可直接打开。
          </p>
        ) : (
          <p>从零开始，不需要其他语言基础。</p>
        )}
        <a href={track.source} target="_blank" rel="noreferrer">
          官方文档 <ArrowUpRight size={13} />
        </a>
      </details>
      <div className={styles.pathColumns}>
        <section>
          {["基础", "进阶"].map((level, index) => (
            <div className={styles.module} key={level}>
              <div className={styles.moduleTitle}>
                <span>0{index + 1}</span>
                <div>
                  <h2>
                    {level === "基础" ? "建立扎实的基础" : "连接概念，走向进阶"}
                  </h2>
                  <p>{level} · 12 节课程</p>
                </div>
              </div>
              <div className={styles.pathLessons}>
                {course.lessons
                  .filter((l) => l.level === level)
                  .map((l) => (
                    <Link to={`/learn/${trackId}/${l.number}`} key={l.id}>
                      <span
                        className={
                          data.lessons[l.id]?.completion
                            ? styles.completedNumber
                            : styles.lessonNumber
                        }
                      >
                        {data.lessons[l.id]?.completion ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          String(l.number).padStart(2, "0")
                        )}
                      </span>
                      <div>
                        <strong>{l.title}</strong>
                        <small>{l.terms.join(" / ")}</small>
                      </div>
                      {data.lessons[l.id]?.completion && (
                        <small>
                          {data.lessons[l.id]?.completion === "passed"
                            ? "自动通过"
                            : "自评完成"}
                        </small>
                      )}
                      <ChevronRight size={16} />
                    </Link>
                  ))}
              </div>
            </div>
          ))}
        </section>
        <aside>
          <div className={styles.projectAside}>
            <span className={styles.eyebrow}>BUILD SOMETHING REAL</span>
            <h2>把知识变成作品</h2>
            <p>先跟随引导，再独立完成。每个项目都附完整参考实现。</p>
            {course.projects.map((p, i) => (
              <Link key={p.id} to={`/projects/${trackId}/${p.id}`}>
                <span>
                  PROJECT 0{i + 1} · {p.guided ? "引导项目" : "独立项目"}
                </span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <span className={styles.inlineLink}>
                  打开项目 <ArrowUpRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
export function ComparePage() {
  const [concept, setConcept] = useState("类型");
  const [a, setA] = useState("python");
  const [b, setB] = useState("javascript");
  const keys = ["类型", "集合", "函数", "错误处理", "对象", "异步"];
  return (
    <>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>CONNECT THE DOTS</div>
        <h1>
          同一个概念，不同的表达<span className={styles.titleDot}>.</span>
        </h1>
        <p>比较语法，更比较它背后的规则。示例用于阅读，请在对应路线执行。</p>
      </div>
      <div className={styles.filterTabs}>
        {keys.map((key) => (
          <button
            className={concept === key ? styles.activeFilter : ""}
            onClick={() => setConcept(key)}
            key={key}
          >
            {key}
          </button>
        ))}
      </div>
      <div className={styles.compareGrid}>
        {[a, b].map((id, index) => {
          const track = getTrack(id)!;
          const item = comparisons[id][concept];
          return (
            <section className={styles.panel} key={index}>
              <div className={styles.compareSelect}>
                <TrackMark track={track} />
                <select
                  aria-label={index === 0 ? "左侧语言" : "右侧语言"}
                  value={id}
                  onChange={(e) => (index === 0 ? setA : setB)(e.target.value)}
                >
                  {tracks.map((t) => (
                    <option value={t.id} key={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <h2>{concept}</h2>
              <p>{item.note}</p>
              <CodeBlock code={item.code} />
              <Link className={styles.inlineLink} to={`/tracks/${id}`}>
                在路线中深入学习 <ArrowRight size={16} />
              </Link>
            </section>
          );
        })}
      </div>
      <div className={styles.bottomNote}>
        <Layers3 size={23} />
        <div>
          <h3>相似的语法，不一定意味着相同的语义。</h3>
          <p>
            留意可变性、缺失值、错误传播与执行环境。SQL 和 Three.js
            使用各自适合的问题模型。
          </p>
        </div>
      </div>
    </>
  );
}
export function LibraryPage() {
  const { data } = useStore();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all(tracks.map((t) => loadCourse(t.id)))
      .then((c) => setLessons(c.flatMap((x) => x.lessons)))
      .catch((e) => setError(String(e)));
  }, []);
  const selected = lessons.filter(
    (l) => data.lessons[l.id]?.bookmarked || data.lessons[l.id]?.notes,
  );
  return (
    <>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>YOUR PERSONAL LIBRARY</div>
        <h1>
          把有用的理解留下来<span className={styles.titleDot}>.</span>
        </h1>
        <p>收藏知识点，记录自己的解释。它们都保存在这个浏览器里。</p>
      </div>
      {error && <p role="alert">{error}</p>}
      {selected.length ? (
        <div className={styles.libraryGrid}>
          {selected.map((l) => (
            <Link
              className={styles.panel}
              to={`/learn/${l.trackId}/${l.number}`}
              key={l.id}
            >
              <span className={styles.eyebrow}>
                {getTrack(l.trackId)?.name} ·{" "}
                {data.lessons[l.id].bookmarked ? "已收藏" : "笔记"}
              </span>
              <h2>{l.title}</h2>
              <p className={styles.notePreview}>
                {data.lessons[l.id].notes || "打开这一课，继续整理你的理解。"}
              </p>
              <span className={styles.inlineLink}>
                回到课程 <ArrowUpRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <FolderHeart size={40} />
          <h2>给未来的自己留一条线索</h2>
          <p>在课程页点击收藏，或写下一段笔记，它们就会出现在这里。</p>
          <Link className="button secondary" to="/courses">
            去探索课程
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </>
  );
}
export function SettingsPage() {
  const { data, importData } = useStore();
  const [incoming, setIncoming] = useState<LearningData | null>(null);
  const [notice, setNotice] = useState("");
  async function read(file: File | undefined) {
    setIncoming(null);
    if (!file) return;
    try {
      if (file.size > 10_000_000) throw new Error("导入文件不能超过 10 MB");
      const parsed = validateData(JSON.parse(await file.text()));
      setIncoming(parsed);
      setNotice("文件验证成功。确认后合并；冲突保留本机完整记录。");
    } catch (error) {
      setNotice(String(error));
    }
  }
  const conflicts = incoming
    ? Object.keys(incoming.lessons).filter((id) => data.lessons[id]).length +
      Object.keys(incoming.projects).filter((id) => data.projects[id]).length
    : 0;
  return (
    <>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>MAKE IT YOURS</div>
        <h1>
          你的工作台，你的数据<span className={styles.titleDot}>.</span>
        </h1>
        <p>无需账号。换设备或清理浏览器前，先带走你的学习记录。</p>
      </div>
      <div className={styles.settingsGrid}>
        <section className={styles.panel}>
          <Download size={26} />
          <h2>导出学习记录</h2>
          <p>包含课程进度、草稿、笔记、答题和项目记录，不包含程序安装文件。</p>
          <div className={styles.dataCounts}>
            <span>{Object.keys(data.lessons).length} 条课程记录</span>
            <span>{Object.keys(data.projects).length} 条项目记录</span>
          </div>
          <button
            className="button"
            onClick={() => {
              download(
                `code-atelier-${new Date().toISOString().slice(0, 10)}.json`,
                JSON.stringify(data, null, 2),
                "application/json",
              );
              setNotice("已生成学习数据备份。");
            }}
          >
            <Download size={16} />
            导出 JSON 备份
          </button>
        </section>
        <section className={styles.panel}>
          <Upload size={26} />
          <h2>导入学习记录</h2>
          <p>
            先校验文件并显示预览。已有本机记录优先，导入不会覆盖本机草稿或笔记。
          </p>
          <label className="button secondary">
            选择备份文件
            <input
              aria-label="导入学习数据"
              type="file"
              accept="application/json,.json"
              onChange={(e) => read(e.target.files?.[0])}
            />
          </label>
          {incoming && (
            <div className={styles.importPreview}>
              <strong>导入预览</strong>
              <p>
                {Object.keys(incoming.lessons).length} 条课程 ·{" "}
                {Object.keys(incoming.projects).length} 条项目 · {conflicts}{" "}
                条冲突保留本机
              </p>
              <button
                className="button"
                onClick={() => {
                  importData(incoming);
                  setIncoming(null);
                  setNotice("导入完成，冲突记录已保留本机版本。");
                }}
              >
                确认合并记录
              </button>
            </div>
          )}
        </section>
      </div>
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
      <section className={`${styles.panel} ${styles.about}`}>
        <ShieldCheck size={24} />
        <div>
          <h2>关于运行与存储</h2>
          <p>
            学习记录绑定当前浏览器和网站地址。清除站点数据、更换端口或使用隐私模式会影响记录保留。Python
            使用标准库浏览器运行环境；本地语言的项目请放在独立练习目录执行。DOM
            预览用于个人学习，不应作为运行不可信代码的安全边界。
          </p>
          <p>
            Code Atelier 1.0 · React / TypeScript / Vite · TIOBE 2026-10
            课程快照
          </p>
        </div>
      </section>
    </>
  );
}
