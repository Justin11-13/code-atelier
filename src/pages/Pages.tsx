import { useLanguage } from "../language";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeftRight,
  Bookmark,
  BookOpenCheck,
  Download,
  FolderHeart,
  Layers3,
  Search,
  ShieldCheck,
  StickyNote,
  Upload,
  X,
} from "lucide-react";
import { tracks, getTrack } from "../content/catalog";
import { getCachedCourse, loadCourse } from "../content/loader";
import type { Course, Lesson } from "../content/types";
import {
  CodeBlock,
  download,
  TrackCard,
  TrackMark,
} from "../components/common";
import { useStore } from "../store/Store";
import { validateData, type LearningData } from "../store/data";
import { comparisons } from "../content/comparisons";
import styles from "../styles/App.module.css";
import discovery from "../styles/Discovery.module.css";
import study from "../styles/StudyPages.module.css";
import { ComparisonTeaching } from "../components/ReferenceTeaching";
import { MotionContent, MotionGroup, MotionList } from "../components/MotionSurface";
export { HomePage } from "./Home";
export function CoursesPage() {
  const { read, tr } = useLanguage();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const normalizedQuery = query.trim().toLowerCase();
  const level = ["基础", "进阶"].includes(params.get("level") ?? "")
    ? params.get("level")!
    : "全部难度";
  const language = tracks.some((track) => track.id === params.get("language"))
    ? params.get("language")!
    : "all";
  const searching = Boolean(normalizedQuery) || level !== "全部难度";
  const searchQuery = useDeferredValue(normalizedQuery);
  const searchInput = useRef<HTMLInputElement>(null);
  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== "all" && value !== "全部难度") next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const [all, setAll] = useState<Record<string, Course>>(() => Object.fromEntries(
    tracks.flatMap(track => { const course = getCachedCourse(track.id); return course ? [[track.id, course]] : []; }),
  ));
  const [error, setError] = useState("");
  useEffect(() => {
    if (!searching) return;
    let alive = true;
    setError("");
    Promise.all(
      tracks.filter(t => language === "all" || t.id === language)
        .map(async (t) => [t.id, await loadCourse(t.id)] as const),
    )
      .then((entries) => {
        if (alive) setAll(previous => ({ ...previous, ...Object.fromEntries(entries) }));
      })
      .catch((e) => {
        if (alive) setError(String(e));
      });
    return () => {
      alive = false;
    };
  }, [searching, language]);
  const selected = tracks.filter(
    (t) => language === "all" || language === t.id,
  );
  const results = useMemo(() => !searching ? [] : tracks.filter(t => language === "all" || language === t.id).flatMap((t) =>
    (all[t.id]?.lessons ?? [])
      .filter(
        (l) =>
          (level === "全部难度" || l.level === level) &&
          (!searchQuery ||
            `${t.name} ${l.title} ${read(l.title)} ${read(l.explanation[0])} ${l.terms.join(" ")} ${l.explanation[0]}`
              .toLowerCase()
              .includes(searchQuery)),
      )
      .map((l) => ({ track: t, lesson: l })),
  ), [all, language, level, searching, searchQuery, read]);
  const searchLoading = searching && !error && selected.some(track => !all[track.id]);
  return (
    <>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>COURSES</div>
        <h1>
          {tr("编程课程")}
        </h1>
        <p>{tr("选择一条路线，或搜索语言、知识点和课程名称。")}</p>
      </div>
      <div className={discovery.searchBar}>
        <div className={discovery.searchField}>
          <Search size={19} />
          <input
            ref={searchInput}
            aria-label={tr("搜索课程")}
            placeholder={tr("搜索语言、知识点或课程…")}
            value={query}
            onChange={(e) => updateFilter("q", e.target.value)}
          />
          {query && (
            <button
              className="iconButton"
              aria-label={tr("清除搜索")}
              onClick={() => {
                updateFilter("q", "");
                searchInput.current?.focus();
              }}
            >
              <X size={15} />
            </button>
          )}
        </div>
        <select
          aria-label={tr("筛选语言")}
          value={language}
          onChange={(e) => updateFilter("language", e.target.value)}
        >
          <option value="all">{tr("全部语言")}</option>
          {tracks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          aria-label={tr("筛选难度")}
          value={level}
          onChange={(e) => updateFilter("level", e.target.value)}
        >
          {["全部难度", "基础", "进阶"].map((l) => (
            <option key={l} value={l}>{tr(l)}</option>
          ))}
        </select>
      </div>
      <div className={study.filterSummary}>
        <span>
          {searching
            ? tr("搜索课程内容")
            : tr("{0} 条学习路线 · 每条 24 节课程", selected.length)}
        </span>
        <div aria-label={tr("当前课程筛选")}>
          {language !== "all" && (
            <button
              onClick={() => updateFilter("language", "all")}
              aria-label={tr("移除语言筛选")}
            >
              {getTrack(language)?.name}
              <X size={13} />
            </button>
          )}
          {level !== "全部难度" && (
            <button
              onClick={() => updateFilter("level", "全部难度")}
              aria-label={tr("移除难度筛选")}
            >
              {tr(level)}
              <X size={13} />
            </button>
          )}
          {normalizedQuery && (
            <button
              onClick={() => {
                updateFilter("q", "");
                searchInput.current?.focus();
              }}
              aria-label={tr("移除关键词筛选")}
            >
              <span>“{query.trim()}”</span>
              <X size={13} />
            </button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert">
          {tr(error)} <button onClick={() => location.reload()}>{tr("重新载入")}</button>
        </p>
      )}
      {searching ? (
        <>
          <p
            className={styles.resultCount}
            aria-live="polite"
            aria-atomic="true"
          >
            {searchLoading
              ? tr("正在载入搜索索引…")
              : tr("{0} 节匹配课程", results.length)}
          </p>
          <MotionList activeKey={results.map(item => item.lesson.id).join(",")} className={styles.lessonList} aria-busy={searchLoading || normalizedQuery !== searchQuery}>
            {results.map(({ track, lesson }) => (
              <Link key={lesson.id} to={`/learn/${track.id}/${lesson.number}`}>
                <TrackMark track={track} />
                <div>
                  <small>
                    {track.name} · {tr(lesson.level)} · {tr("第 {0} 课", lesson.number)}
                  </small>
                  <h3>{read(lesson.title)}</h3>
                  <p>{lesson.terms.map(read).join(" / ")}</p>
                </div>
                <ArrowRight size={18} />
              </Link>
            ))}
          </MotionList>
          {!searchLoading && !error && results.length === 0 && (
            <div className={styles.empty}>
              <Search size={28} />
              <h2>{tr("换个关键词，再试一次。")}</h2>
              <p>{tr("没有找到匹配课程，试试“函数”“异步”或一个语言名称。")}</p>
              <button
                className="button secondary"
                onClick={() => {
                  setParams({}, { replace: true });
                  searchInput.current?.focus();
                }}
              >
                {tr("清除全部筛选")}
              </button>
            </div>
          )}
        </>
      ) : (
        <MotionList activeKey={language} className={styles.trackGrid}>
          {selected.map((t) => (
            <TrackCard key={t.id} track={t} />
          ))}
        </MotionList>
      )}
      <p className={styles.sourceNote}>
        {tr("语言榜单固定采用")}{" "}
        <a
          href="https://www.tiobe.com/tiobe-index/"
          target="_blank"
          rel="noreferrer"
        >
          {tr("TIOBE 2026 年 10 月前十")}
        </a>
        {tr("，另外加入 PHP 与 WebGL / Three.js 专题。榜单衡量热度，不代表学习顺序。")}
      </p>
    </>
  );
}
export { TrackPage } from "./Track";
const concepts = ["类型", "集合", "函数", "错误处理", "对象", "异步"];
export function ComparePage() {
  const { read, tr } = useLanguage();
  const [params, setParams] = useSearchParams();
  const concept = concepts.includes(params.get("concept") ?? "")
    ? params.get("concept")!
    : "类型";
  const a = getTrack(params.get("a") ?? "")?.id ?? "python";
  const b = getTrack(params.get("b") ?? "")?.id ?? "javascript";
  const select = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
  };
  return (
    <>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>COMPARE</div>
        <h1>
          {tr("跨语言对照")}
        </h1>
        <p>{tr("选择两种语言，对照同一个概念的写法与运行结果。")}</p>
      </div>
      <MotionGroup activeKey={concept} className={study.conceptBar} role="group" aria-label={tr("选择对照概念")}>
        {concepts.map((key) => (
          <button
            aria-pressed={concept === key}
            onClick={() => select("concept", key)}
            key={key}
          >
            {tr(key)}
          </button>
        ))}
      </MotionGroup>
      <div className={study.comparisonToolbar}>
        <span aria-live="polite">
          {getTrack(a)?.name} <span>{tr("与")}</span> {getTrack(b)?.name}{" "}
          <span>· {tr(concept)}</span>
        </span>
        <button
          className="button secondary"
          onClick={() => {
            const next = new URLSearchParams(params);
            next.set("a", b);
            next.set("b", a);
            setParams(next, { replace: true });
          }}
        >
          <ArrowLeftRight size={16} />
          {tr("交换语言")}
        </button>
      </div>
      <MotionContent activeKey={`${a}:${b}:${concept}`} className={`${styles.compareGrid} ${study.compareGrid}`}>
        {[a, b].map((id, index) => {
          const track = getTrack(id)!;
          const item = comparisons[id][concept];
          return (
            <section
              className={`${styles.panel} ${study.compareCard}`}
              key={index}
              aria-label={tr("{0} {1} 对照", index === 0 ? tr("左侧") : tr("右侧"), track.name)}
            >
              <div className={styles.compareSelect}>
                <TrackMark track={track} />
                <select
                  aria-label={index === 0 ? tr("左侧语言") : tr("右侧语言")}
                  value={id}
                  onChange={(e) =>
                    select(index === 0 ? "a" : "b", e.target.value)
                  }
                >
                  {tracks.map((t) => (
                    <option value={t.id} key={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className={study.comparisonBody} key={id + concept}>
                <span className={study.smallLabel}>
                  {track.name} / {tr(concept)}
                </span>
                <h2>{tr(concept)}</h2>
                <p>{read(item.note)}</p>
                <CodeBlock
                  code={item.code}
                  language={track.editor}
                  label={tr("{0} {1}示例", track.name, tr(concept))}
                />
                <ComparisonTeaching trackId={id} concept={concept} code={item.code} language={track.editor} />
              </div>
              <Link className={styles.inlineLink} to={`/tracks/${id}`}>
                {tr("在路线中深入学习")} <ArrowRight size={16} />
              </Link>
            </section>
          );
        })}
      </MotionContent>
      <div className={styles.bottomNote}>
        <Layers3 size={23} />
        <div>
          <h3>{tr("相似的语法，不一定意味着相同的语义。")}</h3>
          <p>
            {tr("留意可变性、缺失值、错误传播与执行环境。SQL 和 Three.js 使用各自适合的问题模型。")}
          </p>
        </div>
      </div>
    </>
  );
}
export function LibraryPage() {
  const { read, tr } = useLanguage();
  const { data } = useStore();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const filter = ["bookmarks", "notes"].includes(params.get("show") ?? "")
    ? params.get("show")!
    : "all";
  const searchInput = useRef<HTMLInputElement>(null);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== "all") next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const savedTrackKey = useMemo(() => tracks.filter(track => Object.entries(data.lessons).some(
    ([id, record]) => id.startsWith(track.id + "-") && (record.bookmarked || record.notes?.trim()),
  )).map(track => track.id).join(","), [data.lessons]);
  useEffect(() => {
    let alive = true;
    Promise.all((savedTrackKey ? savedTrackKey.split(",") : []).map(id => loadCourse(id)))
      .then((c) => {
        if (alive) {
          setLessons(c.flatMap((x) => x.lessons));
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (alive) {
          setError(String(e));
          setLoaded(true);
        }
      });
    return () => {
      alive = false;
    };
  }, [savedTrackKey]);
  const selected = lessons.filter(
    (l) => data.lessons[l.id]?.bookmarked || data.lessons[l.id]?.notes?.trim(),
  );
  const visible = selected
    .filter((lesson) => {
      const record = data.lessons[lesson.id];
      return (
        (filter !== "bookmarks" || record.bookmarked) &&
        (filter !== "notes" || record.notes?.trim()) &&
        `${getTrack(lesson.trackId)?.name} ${lesson.title} ${read(lesson.title)} ${record.notes ?? ""}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      );
    })
    .sort(
      (a, b) => data.lessons[b.id].updatedAt - data.lessons[a.id].updatedAt,
    );
  const categories = [
    { id: "all", label: "全部", count: selected.length },
    {
      id: "bookmarks",
      label: "收藏",
      count: selected.filter((l) => data.lessons[l.id].bookmarked).length,
    },
    {
      id: "notes",
      label: "笔记",
      count: selected.filter((l) => data.lessons[l.id].notes?.trim()).length,
    },
  ];
  return (
    <>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>LIBRARY</div>
        <h1>
          {tr("收藏与笔记")}
        </h1>
        <p>{tr("收藏知识点，记录自己的解释。它们都保存在这个浏览器里。")}</p>
      </div>
      <div className={study.libraryToolbar}>
        <MotionGroup activeKey={filter}
          className={study.conceptBar}
          role="group"
          aria-label={tr("筛选收藏与笔记")}
        >
          {categories.map((item) => (
            <button
              key={item.id}
              aria-pressed={filter === item.id}
              onClick={() => update("show", item.id)}
            >
              {tr(item.label)}
              <span>{item.count}</span>
            </button>
          ))}
        </MotionGroup>
        <div className={`${discovery.searchField} ${study.librarySearch}`}>
          <Search size={17} />
          <input
            ref={searchInput}
            aria-label={tr("搜索收藏与笔记")}
            placeholder={tr("搜索课程或笔记内容…")}
            value={query}
            onChange={(e) => update("q", e.target.value)}
          />
          {query && (
            <button
              className="iconButton"
              aria-label={tr("清除笔记搜索")}
              onClick={() => {
                update("q", "");
                searchInput.current?.focus();
              }}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>
      {error && <p role="alert">{tr(error)}</p>}
      {!loaded ? (
        <div className={styles.empty} role="status">
          {tr("正在整理你的收藏与笔记…")}
        </div>
      ) : error ? (
        <div className={styles.empty}>
          <h2>{tr("暂时无法打开收藏")}</h2>
          <p>{tr("学习记录仍保存在本机，可以重新载入课程后再试。")}</p>
          <button
            className="button secondary"
            onClick={() => location.reload()}
          >
            {tr("重新加载")}
          </button>
        </div>
      ) : visible.length ? (
        <>
          <p className={study.collectionCount} aria-live="polite">
            {visible.length} {tr("条学习线索 · 最近更新优先")}
          </p>
          <MotionList activeKey={visible.map(item => item.id).join(",")} className={`${styles.libraryGrid} ${study.libraryGrid}`}>
            {visible.map((l) => (
              <Link
                className={`${styles.panel} ${study.libraryCard}`}
                to={`/learn/${l.trackId}/${l.number}`}
                key={l.id}
              >
                <div className={study.libraryCardTop}>
                  <TrackMark track={getTrack(l.trackId)!} />
                  <span>
                    {getTrack(l.trackId)?.name}
                    <small>{tr("第 {0} 课", String(l.number).padStart(2, "0"))}</small>
                  </span>
                  {data.lessons[l.id].bookmarked && (
                    <Bookmark size={17} aria-label={tr("已收藏")} />
                  )}
                </div>
                <h2>{read(l.title)}</h2>
                <p className={study.notePreview} data-assistant-private>
                  {data.lessons[l.id].notes?.trim()
                    ? data.lessons[l.id].notes!.slice(0, 220) +
                      (data.lessons[l.id].notes!.length > 220 ? "…" : "")
                    : tr("打开这一课，继续整理你的理解。")}
                </p>
                <div className={study.libraryCardFooter}>
                  <UpdatedTime value={data.lessons[l.id].updatedAt} />
                  <span className={styles.inlineLink}>
                    {tr("回到课程")} <ArrowUpRight size={16} />
                  </span>
                </div>
              </Link>
            ))}
          </MotionList>
        </>
      ) : selected.length ? (
        <div className={styles.empty}>
          <Search size={34} />
          <h2>{tr("暂时没有匹配的学习线索")}</h2>
          <p>{tr("试试课程名称或笔记中的词，也可以查看全部收藏与笔记。")}</p>
          <button
            className="button secondary"
            onClick={() => {
              setParams({}, { replace: true });
              searchInput.current?.focus();
            }}
          >
            {tr("显示全部收藏与笔记")}
          </button>
        </div>
      ) : (
        <div className={styles.empty}>
          <FolderHeart size={40} />
          <h2>{tr("还没有收藏或笔记")}</h2>
          <p>{tr("在课程页点击收藏，或写下一段笔记，它们就会出现在这里。")}</p>
          <Link className="button secondary" to="/courses">
            {tr("去探索课程")}
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </>
  );
}
export function SettingsPage() {
  const { tr } = useLanguage();
  const { data, importData, saveStatus, error: storageError } = useStore();
  const [incoming, setIncoming] = useState<LearningData | null>(null);
  const [fileName, setFileName] = useState("");
  const [notice, setNotice] = useState("");
  const readGeneration = useRef(0);
  const pendingImport = useRef<{ generation: number; before: LearningData } | null>(null);
  useEffect(() => {
    const pending = pendingImport.current;
    if (!pending) return;
    if (pending.generation !== readGeneration.current) { pendingImport.current = null; return; }
    // importData updates memory first; only the transaction's saved state proves
    // that a full navigation can safely read the newly merged records back.
    if (data === pending.before) return;
    if (saveStatus === "error" || storageError) {
      pendingImport.current = null;
      setNotice("保存失败，合并记录仍在当前页面内存中。请先导出 JSON 备份，不要刷新或关闭页面。");
    } else if (saveStatus === "saved") {
      pendingImport.current = null;
      setNotice("导入完成，冲突记录已保留本机版本。");
    }
  }, [data, saveStatus, storageError]);
  async function read(file: File | undefined) {
    const generation = ++readGeneration.current;
    setIncoming(null);
    setFileName("");
    if (!file) return;
    setNotice("正在校验备份文件…");
    try {
      if (file.size > 10_000_000) throw new Error("导入文件不能超过 10 MB");
      const parsed = validateData(JSON.parse(await file.text()));
      if (generation !== readGeneration.current) return;
      setIncoming(parsed);
      setFileName(file.name);
      setNotice("文件验证成功。确认后合并；冲突保留本机完整记录。");
    } catch (error) {
      if (generation !== readGeneration.current) return;
      setNotice(String(error));
    }
  }
  const conflicts = incoming
    ? Object.keys(incoming.lessons).filter((id) => data.lessons[id]).length +
      Object.keys(incoming.projects).filter((id) => data.projects[id]).length +
      Object.keys(incoming.practice ?? {}).filter((id) => data.practice?.[id])
        .length
    : 0;
  return (
    <>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>SETTINGS</div>
        <h1>
          {tr("学习数据与备份")}
        </h1>
        <p>{tr("学习记录保存在当前浏览器中。换设备或清理数据前，请先导出备份。")}</p>
      </div>
      <DataSnapshot data={data} label={tr("本机学习记录概览")} />
      <div className={`${styles.settingsGrid} ${study.settingsGrid}`}>
        <section className={`${styles.panel} ${study.settingsCard}`}>
          <Download size={26} />
          <h2>{tr("导出学习记录")}</h2>
          <p>{tr("包含课程进度、草稿、笔记、答题和项目记录，不包含程序安装文件。")}</p>
          <div className={styles.dataCounts}>
            <span>{Object.keys(data.lessons).length} {tr("条课程记录")}</span>
            <span>{Object.keys(data.projects).length} {tr("条项目记录")}</span>
            <span>{Object.keys(data.practice ?? {}).length} {tr("条进阶训练")}</span>
          </div>
          <div className={study.settingsActions}>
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
              {tr("导出 JSON 备份")}
            </button>
          </div>
        </section>
        <section className={`${styles.panel} ${study.settingsCard}`}>
          <Upload size={26} />
          <h2>{tr("导入学习记录")}</h2>
          <p>
            {tr("先校验文件并显示预览。已有本机记录优先，导入不会覆盖本机草稿或笔记。")}
          </p>
          <div className={study.settingsActions}>
            <label className="button secondary">
              {tr("选择备份文件")}
              <input
                aria-label={tr("导入学习数据")}
                type="file"
                accept="application/json,.json"
                onChange={(e) => {
                  void read(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </section>
        {incoming && (
          <div className={`${styles.importPreview} ${study.importPreview}`}>
            <span className={study.smallLabel}>READY TO MERGE</span>
            <h3>{tr("导入预览")}</h3>
            <p className={study.fileName}>{fileName}</p>
            <p>
              {Object.keys(incoming.lessons).length} {tr("条课程 ·")}{" "}
              {Object.keys(incoming.projects).length} {tr("条项目 ·")} {conflicts}{" "}
              {tr("条冲突保留本机")}
            </p>
            <p>
              {Object.keys(incoming.practice ?? {}).length}{" "}
              {tr("条进阶训练记录，包含作答、代码与自评；合并时同样保留已有本机记录。")}
            </p>
            <DataSnapshot data={incoming} label={tr("备份文件记录概览")} />
            <p>
              {tr("将新增")}{" "}
              {
                Object.keys(incoming.lessons).filter(
                  (id) => !data.lessons[id],
                ).length
              }{" "}
              {tr("条课程记录、")}
              {
                Object.keys(incoming.projects).filter(
                  (id) => !data.projects[id],
                ).length
              }{" "}
              {tr("条项目记录。已有记录按整条保留本机版本。")}
            </p>
            <div className={study.importActions}>
              <button
                className="button"
                onClick={() => {
                  pendingImport.current = { generation: readGeneration.current, before: data };
                  setNotice("正在保存导入记录…请等待完成后再刷新页面。");
                  try {
                    importData(incoming);
                    setIncoming(null);
                  } catch (error) {
                    pendingImport.current = null;
                    setNotice(tr("导入失败：{0}", String(error)));
                  }
                }}
              >
                {tr("确认合并记录")}
              </button>
              <button
                className="button secondary"
                onClick={() => {
                  ++readGeneration.current;
                  setIncoming(null);
                  setFileName("");
                  setNotice("已取消导入，本机记录未改动。");
                }}
              >
                {tr("取消导入")}
              </button>
            </div>
          </div>
        )}
      </div>
      {notice && (
        <p className={styles.notice} role="status">
          {tr(notice)}
        </p>
      )}
      <section
        className={`${styles.panel} ${styles.about} ${study.storageAbout}`}
      >
        <ShieldCheck size={24} />
        <div>
          <h2>{tr("关于运行与存储")}</h2>
          <p>
            {tr("学习记录绑定当前浏览器和网站地址。清除站点数据、更换端口或使用隐私模式会影响记录保留。Python 使用标准库浏览器运行环境；本地语言的项目请放在独立练习目录执行。DOM 预览用于个人学习，不应作为运行不可信代码的安全边界。")}
          </p>
          <p>
            {tr("Code Atelier 1.0 · React / TypeScript / Vite · TIOBE 2026-10 课程快照")}
          </p>
        </div>
      </section>
    </>
  );
}
function UpdatedTime({ value }: { value: number }) {
  const { locale, tr } = useLanguage();
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return <time>{tr("更新时间未知")}</time>;
  return (
    <time dateTime={date.toISOString()} title={date.toLocaleString(locale)}>
      {date.toLocaleDateString(locale, { month: "short", day: "numeric" })}{" "}
      {tr("更新")}
    </time>
  );
}
function DataSnapshot({ data, label }: { data: LearningData; label: string }) {
  const { tr } = useLanguage();
  const records = Object.values(data.lessons);
  return (
    <dl className={study.dataSnapshot} aria-label={label}>
      <div>
        <dt>
          <BookOpenCheck size={16} />
          {tr("完成课程")}
        </dt>
        <dd>
          {records.filter((record) => record.completion).length}
          <span> / 288</span>
        </dd>
      </div>
      <div>
        <dt>
          <Bookmark size={16} />
          {tr("收藏课程")}
        </dt>
        <dd>{records.filter((record) => record.bookmarked).length}</dd>
      </div>
      <div>
        <dt>
          <StickyNote size={16} />
          {tr("学习笔记")}
        </dt>
        <dd>{records.filter((record) => record.notes?.trim()).length}</dd>
      </div>
    </dl>
  );
}
