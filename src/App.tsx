import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Braces,
  ChevronRight,
  Code2,
  Compass,
  FolderHeart,
  Home,
  Menu,
  Moon,
  Settings2,
  Sun,
  X,
} from "lucide-react";
import { useStore } from "./store/Store";
import {
  HomePage,
  CoursesPage,
  TrackPage,
  ComparePage,
  LibraryPage,
  SettingsPage,
} from "./pages/Pages";
import { LessonPage } from "./pages/Lesson";
import { ProjectPage } from "./pages/Project";
import { usePresence } from "./components/motion";
import styles from "./styles/App.module.css";
const nav = [
  { path: "/", label: "学习概览", en: "Overview", icon: Home },
  { path: "/courses", label: "探索课程", en: "Courses", icon: Compass },
  { path: "/compare", label: "跨语言对照", en: "Compare", icon: Braces },
  {
    path: "/library",
    label: "我的收藏与笔记",
    en: "My library",
    icon: FolderHeart,
  },
];
export function App() {
  const location = useLocation();
  const store = useStore();
  const [drawer, setDrawer] = useState(false);
  const backdropVisible = usePresence(drawer);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("atelier-theme") ?? "light";
    } catch {
      return "light";
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("atelier-theme", theme);
    } catch {
      /* Store banner handles IndexedDB availability independently. */
    }
  }, [theme]);
  useEffect(() => {
    setDrawer(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  const workbench = location.pathname.startsWith("/learn/");
  const finished = Object.values(store.data.lessons).filter(
    (r) => r.completion,
  ).length;
  return (
    <div
      className={`${styles.shell} ${workbench ? styles.workbenchShell : ""}`}
    >
      <a className="skipLink" href="#main">
        跳到主要内容
      </a>
      {backdropVisible && (
        <button
          data-closing={!drawer}
          className={styles.backdrop}
          aria-label="关闭导航"
          onClick={() => setDrawer(false)}
        />
      )}
      <aside
        className={`${styles.sidebar} ${drawer ? styles.openSidebar : ""}`}
      >
        <Link className={styles.brand} to="/">
          <span className={styles.brandMark}>
            <Code2 size={23} />
          </span>
          <span>
            Code Atelier<small>码间 · 编程学习工作台</small>
          </span>
        </Link>
        <button
          className={`${styles.closeMenu} iconButton`}
          aria-label="关闭导航"
          onClick={() => setDrawer(false)}
        >
          <X />
        </button>
        <div className={styles.navSection}>WORKSPACE / 学习空间</div>
        <nav aria-label="主要导航">
          {nav.map(({ path, label, en, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.activeNav : ""}`
              }
            >
              <Icon size={19} />
              <span>
                {label}
                <small>{en}</small>
              </span>
              {path === "/courses" && (
                <span className={styles.navCount}>12</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className={styles.sidebarLesson}>
          <span className={styles.sidebarCircle}>
            <BookOpen size={18} />
          </span>
          <p>
            每一次动手，
            <br />
            都让理解更进一步。
          </p>
          <Link to="/learn/python/1">
            写下第一行代码 <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className={styles.sidebarBottom}>
          <div className={styles.miniProgress}>
            <span>你的学习足迹</span>
            <strong>
              {finished}
              <small> / 288</small>
            </strong>
          </div>
          <div className={styles.darkProgress}>
            <span style={{ width: `${(finished / 288) * 100}%` }} />
          </div>
          <NavLink className={styles.settingsLink} to="/settings">
            <Settings2 size={17} /> 设置与数据
          </NavLink>
          <div className={styles.localStatus}>
            <span />
            所有学习记录保存在本机
          </div>
        </div>
      </aside>
      <div className={styles.mainWrap}>
        <header className={styles.topbar}>
          <button
            className={`${styles.menuButton} iconButton`}
            aria-label="打开导航"
            onClick={() => setDrawer(true)}
          >
            <Menu size={21} />
          </button>
          <div className={styles.breadcrumb}>
            <span>学习空间</span>
            <ChevronRight size={14} />
            <strong>
              {workbench
                ? "学习工作台"
                : location.pathname.startsWith("/projects")
                  ? "项目实战"
                  : location.pathname.startsWith("/tracks")
                    ? "学习路线"
                    : (nav.find((n) => n.path === location.pathname)?.label ??
                      "设置与数据")}
            </strong>
          </div>
          <div className={styles.topbarRight}>
            <span className={styles.localPill}>
              <span /> LOCAL WORKSPACE
            </span>
            <button
              className="iconButton"
              aria-label={theme === "light" ? "切换深色主题" : "切换浅色主题"}
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <span className={styles.avatar}>ME</span>
          </div>
        </header>
        {store.error && (
          <div className={styles.storageError} role="alert">
            {store.error} <Link to="/settings">导出当前数据</Link>
          </div>
        )}
        <main
          id="main"
          className={workbench ? styles.workbenchMain : styles.main}
        >
          {!store.ready ? (
            <div className={styles.empty}>正在读取本机学习记录…</div>
          ) : (
            <div className={styles.pageTransition} key={location.pathname}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/tracks/:trackId" element={<TrackPage />} />
                <Route
                  path="/learn/:trackId/:lessonNumber"
                  element={<LessonPage theme={theme} />}
                />
                <Route
                  path="/projects/:trackId/:projectId"
                  element={<ProjectPage theme={theme} />}
                />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route
                  path="*"
                  element={
                    <div className={styles.empty}>
                      <h1>这一页还没有代码</h1>
                      <p>链接可能有误，回到课程中心继续学习。</p>
                      <Link className="button" to="/courses">
                        探索课程
                      </Link>
                    </div>
                  }
                />
              </Routes>
            </div>
          )}
        </main>
        {!workbench && (
          <footer className={styles.footer}>
            <span>
              CODE ATELIER <span>·</span> 把理解写进代码里。
            </span>
            <span>
              为专注而设计 <Code2 size={14} />
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}
