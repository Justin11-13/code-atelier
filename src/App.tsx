import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { Code2 } from "lucide-react";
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
import { getTrack } from "./content/catalog";
import { PageBoundary } from "./components/PageBoundary";
import { FloatingDock, FloatingHeader, workspaceLinks } from "./components/FloatingChrome";
import styles from "./styles/App.module.css";
import chrome from "./styles/FloatingChrome.module.css";
const PracticePage = lazy(() => import("./pages/Practice"));
const GraphicsLab = lazy(() => import("./pages/GraphicsLab"));
const PageAssistant = lazy(() => import("./components/LessonAssistant").then((module) => ({ default: module.LessonAssistant })));
const nav = workspaceLinks;
export function App() {
  const location = useLocation();
  const store = useStore();
  const [navigationOpen, setNavigationOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);
  const [focusMode, setFocusMode] = useState(() => {
    try {
      return localStorage.getItem("atelier-focus") === "true";
    } catch {
      return false;
    }
  });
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
      className={`${styles.shell} ${chrome.shell} ${workbench ? styles.workbenchShell : ""}`}
      data-focus-mode={focused}
    >
      <a className="skipLink" href="#main">
        跳到主要内容
      </a>
      <div
        className={styles.mainWrap}
        data-workspace-main
        inert={navigationOpen || undefined}
      >
        <FloatingHeader
          title={pageTitle}
          theme={theme}
          workbench={workbench}
          focused={focused}
          onFocusChange={() => setFocusMode(!focusMode)}
          onThemeChange={() => {
            setTheme(theme === "light" ? "dark" : "light");
          }}
        />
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
            <div className={styles.routeContent}>
              <PageBoundary resetKey={location.pathname}><Routes>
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
      <FloatingDock finished={finished} focused={focused} onMenuChange={setNavigationOpen} />
    </div>
  );
}
