import { useLanguage } from "./language";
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
  const { tr } = useLanguage();
  const location = useLocation();
  const store = useStore();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);
  const [focusMode, setFocusMode] = useState(() => {
    try {
      return localStorage.getItem("atelier-focus") === "true";
    } catch {
      return false;
    }
  });
  const theme = "dark";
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
    ? tr("{0} · 第 {1} 课", routeTrack?.name ?? tr("课程"), path[3])
    : path[1] === "tracks"
      ? tr("{0} 路线", routeTrack?.name ?? tr("学习"))
      : path[1] === "projects"
        ? tr("{0} 项目实战", routeTrack?.name ?? tr("编程"))
        : tr(nav.find(
            (item) =>
              item.path === location.pathname ||
              location.pathname.startsWith(item.path + "/"),
          )?.label ?? "设置与数据");
  useEffect(() => {
    document.title = tr("{0} · Code Atelier 码间", pageTitle);
  }, [pageTitle, tr]);
  useEffect(() => {
    try {
      localStorage.setItem("atelier-focus", String(focusMode));
    } catch {
      /* View preferences are optional when storage is unavailable. */
    }
  }, [focusMode]);
  return (
    <div
      className={`${styles.shell} ${chrome.shell} ${workbench ? styles.workbenchShell : ""}`}
      data-focus-mode={focused}
    >
      <a className="skipLink" href="#main">
        {tr("跳到主要内容")}
      </a>
      <div
        className={styles.mainWrap}
        data-workspace-main
      >
        <FloatingHeader
          title={pageTitle}
          workbench={workbench}
          focused={focused}
          onFocusChange={() => setFocusMode(!focusMode)}
        />
        {store.error && (
          <div className={styles.storageError} role="alert">
            {tr(store.error)} <Link to="/settings">{tr("导出当前数据")}</Link>
          </div>
        )}
        <main
          ref={main}
          tabIndex={-1}
          id="main"
          className={workbench ? styles.workbenchMain : styles.main}
        >
          {!store.ready ? (
            <div className={styles.empty}>{tr("正在读取本机学习记录…")}</div>
          ) : (
            <div className={styles.routeContent} data-motion-route>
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
                      fallback={<p role="status">{tr("正在准备图形实验室…")}</p>}
                    >
                      <GraphicsLab theme={theme} />
                    </Suspense>
                  }
                />
                <Route
                  path="/practice"
                  element={
                    <Suspense fallback={<p role="status">{tr("正在整理进阶题库…")}</p>}>
                      <PracticePage theme={theme} />
                    </Suspense>
                  }
                />
                <Route
                  path="/practice/:questionId"
                  element={
                    <Suspense fallback={<p role="status">{tr("正在打开训练题…")}</p>}>
                      <PracticePage theme={theme} />
                    </Suspense>
                  }
                />
                <Route
                  path="*"
                  element={
                    <div className={styles.empty}>
                      <h1>{tr("这一页还没有代码")}</h1>
                      <p>{tr("链接可能有误，回到课程中心继续学习。")}</p>
                      <Link className="button" to="/courses">
                        {tr("探索课程")}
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
              CODE ATELIER <span>·</span> {tr("把理解写进代码里。")}
            </span>
            <span>
              {tr("为专注而设计")} <Code2 size={14} />
            </span>
          </footer>
        )}
      </div>
      <FloatingDock focused={focused} />
    </div>
  );
}
