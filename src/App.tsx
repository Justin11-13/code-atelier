import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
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
  GraduationCap,
  Box,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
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
import { useDialogFocus } from "./components/useDialogFocus";
import { getTrack } from "./content/catalog";
import { PageBoundary } from "./components/PageBoundary";
import { RefreshButton } from "./components/RefreshButton";
import styles from "./styles/App.module.css";
import workspace from "./styles/Workspace.module.css";
const PracticePage = lazy(() => import("./pages/Practice"));
const GraphicsLab = lazy(() => import("./pages/GraphicsLab"));
const PageAssistant = lazy(() => import("./components/LessonAssistant").then((module) => ({ default: module.LessonAssistant })));
const nav = [
  { path: "/", label: "学习概览", en: "Overview", icon: Home },
  { path: "/courses", label: "探索课程", en: "Courses", icon: Compass },
  { path: "/compare", label: "跨语言对照", en: "Compare", icon: Braces },
  {
    path: "/lab/graphics",
    label: "实时 3D 实验室",
    en: "Three.js / WebGL",
    icon: Box,
  },
  {
    path: "/practice",
    label: "题库与理论",
    en: "Degree / Intern",
    icon: GraduationCap,
  },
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
  const navigation = useRef<HTMLElement>(null);
  const navigationButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);
  const closeNavigation = useCallback(() => setDrawer(false), []);
  useDialogFocus(drawer, navigation, navigationButton, closeNavigation);
  const [focusMode, setFocusMode] = useState(() => {
    try {
      return localStorage.getItem("atelier-focus") === "true";
    } catch {
      return false;
    }
  });
  const backdropVisible = usePresence(drawer);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("atelier-theme");
      return saved === "light" || saved === "dark" ? saved : "dark";
    } catch {
      return "dark";
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#000000" : "#f7f9fc");
    try {
      localStorage.setItem("atelier-theme", theme);
    } catch {
      /* Store banner handles IndexedDB availability independently. */
    }
  }, [theme]);
  useEffect(() => {
    setDrawer(false);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (previousPath.current !== location.pathname)
      main.current?.focus({ preventScroll: true });
    previousPath.current = location.pathname;
  }, [location.pathname]);
  const workbench = location.pathname.startsWith("/learn/");
  const focused = workbench && focusMode;
  const path = location.pathname.split("/");
  const routeTrack = getTrack(path[2] ?? "");
  const pageTitle = workbench
    ? `${routeTrack?.name ?? "课程"} · 第 ${path[3]} 课`
    : path[1] === "tracks"
      ? `${routeTrack?.name ?? "学习"} 路线`
      : path[1] === "projects"
        ? `${routeTrack?.name ?? "编程"} 项目实战`
        : (nav.find(
            (item) =>
              item.path === location.pathname ||
              location.pathname.startsWith(item.path + "/"),
          )?.label ?? "设置与数据");
  useEffect(() => {
    document.title = `${pageTitle} · Code Atelier 码间`;
  }, [pageTitle]);
  useEffect(() => {
    const query = matchMedia("(max-width: 760px)");
    const update = () => {
      if (!query.matches) setDrawer(false);
    };
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("atelier-focus", String(focusMode));
    } catch {
      /* View preferences are optional when storage is unavailable. */
    }
  }, [focusMode]);
  const finished = Object.values(store.data.lessons).filter(
    (r) => r.completion,
  ).length;
  return (
    <div
      className={`${styles.shell} ${workspace.workspace} ${workbench ? styles.workbenchShell : ""} ${focused ? workspace.focusMode : ""}`}
      data-focus-mode={focused}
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
        ref={navigation}
        id="workspace-navigation"
        role={drawer ? "dialog" : undefined}
        aria-modal={drawer || undefined}
        aria-label={drawer ? "学习导航" : undefined}
        data-workspace-sidebar
        aria-hidden={focused || undefined}
        inert={focused || undefined}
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
          data-dialog-close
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
      <div
        className={styles.mainWrap}
        data-workspace-main
        inert={drawer || undefined}
      >
        <header className={styles.topbar}>
          {!focused && (
            <button
              ref={navigationButton}
              aria-controls="workspace-navigation"
              aria-expanded={drawer}
              className={`${styles.menuButton} iconButton`}
              aria-label="打开导航"
              onClick={() => setDrawer(true)}
            >
              <Menu size={21} />
            </button>
          )}
          <div className={styles.breadcrumb}>
            <Link to="/">学习空间</Link>
            <ChevronRight size={14} />
            <strong>
              {workbench
                ? "学习工作台"
                : location.pathname.startsWith("/projects")
                  ? "项目实战"
                  : location.pathname.startsWith("/tracks")
                    ? "学习路线"
                    : (nav.find(
                        (n) =>
                          n.path === location.pathname ||
                          location.pathname.startsWith(n.path + "/"),
                      )?.label ?? "设置与数据")}
            </strong>
          </div>
          <div className={styles.topbarRight}>
            {workbench && (
              <button
                className={workspace.focusButton}
                aria-pressed={focusMode}
                aria-label="专注模式"
                title={
                  focused ? "退出专注模式，显示导航" : "专注模式，收起导航"
                }
                onClick={() => {
                  setDrawer(false);
                  setFocusMode(!focusMode);
                }}
              >
                {focused ? (
                  <PanelLeftOpen size={16} />
                ) : (
                  <PanelLeftClose size={16} />
                )}
                <span>专注模式</span>
              </button>
            )}
            <span className={styles.localPill}>
              <span /> LOCAL WORKSPACE
            </span>
            <RefreshButton key={location.pathname + location.search} />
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
          ref={main}
          tabIndex={-1}
          id="main"
          className={workbench ? styles.workbenchMain : styles.main}
        >
          {!store.ready ? (
            <div className={styles.empty}>正在读取本机学习记录…</div>
          ) : (
            <div className={styles.pageTransition} key={location.pathname}>
              <PageBoundary key={location.pathname}><Routes>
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
                  path="/lab/graphics"
                  element={
                    <Suspense
                      fallback={<p role="status">正在准备图形实验室…</p>}
                    >
                      <GraphicsLab theme={theme} />
                    </Suspense>
                  }
                />
                <Route
                  path="/practice"
                  element={
                    <Suspense fallback={<p role="status">正在整理进阶题库…</p>}>
                      <PracticePage theme={theme} />
                    </Suspense>
                  }
                />
                <Route
                  path="/practice/:questionId"
                  element={
                    <Suspense fallback={<p role="status">正在打开训练题…</p>}>
                      <PracticePage theme={theme} />
                    </Suspense>
                  }
                />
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
              </Routes></PageBoundary>
            </div>
          )}
        </main>
        {!workbench && location.pathname !== "/lab/graphics" && !/^\/practice\/[^/]+/.test(location.pathname) && <Suspense fallback={null}><PageAssistant key={location.pathname} contextLabel={pageTitle} /></Suspense>}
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
