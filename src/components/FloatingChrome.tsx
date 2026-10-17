import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Box, Braces, Code2, Compass,
  FolderHeart, GraduationCap, Home, Maximize2, Minimize2, Moon,
  Settings2, Sun,
} from "lucide-react";
import { RefreshButton } from "./RefreshButton";
import styles from "../styles/FloatingChrome.module.css";

export const workspaceLinks = [
  { path: "/", label: "学习概览", short: "概览", icon: Home },
  { path: "/courses", label: "探索课程", short: "课程", icon: Compass },
  { path: "/practice", label: "题库与理论", short: "题库", icon: GraduationCap },
  { path: "/lab/graphics", label: "实时 3D 实验室", short: "实验室", icon: Box },
  { path: "/compare", label: "跨语言对照", short: "对照", icon: Braces },
  { path: "/library", label: "我的收藏与笔记", short: "收藏", icon: FolderHeart },
  { path: "/settings", label: "设置与数据", short: "设置", icon: Settings2 },
];

function activeDestination(pathname: string) {
  if (/^\/(tracks|learn|projects)\//.test(pathname)) return "/courses";
  return workspaceLinks.find(({ path }) => path === pathname || (path !== "/" && pathname.startsWith(`${path}/`)))?.path;
}

export function FloatingHeader({ title, theme, onThemeChange, workbench, focused, onFocusChange }: {
  title: string;
  theme: "light" | "dark";
  onThemeChange: () => void;
  workbench: boolean;
  focused: boolean;
  onFocusChange: () => void;
}) {
  const location = useLocation();
  return (
    <header className={styles.header} data-floating-header data-compact={focused}>
      <Link className={styles.brand} to="/" aria-label="Code Atelier · 学习概览">
        <span className={styles.brandMark}><Code2 size={20} /></span>
        <span>Code Atelier<small>把理解写进代码里</small></span>
      </Link>
      <div className={styles.context} aria-label="当前位置"><span />{title}</div>
      <div className={styles.actions}>
        {workbench && <button type="button" className={styles.control} aria-label="专注模式" aria-pressed={focused}
          title={focused ? "退出专注模式" : "专注模式，精简导航"} onClick={onFocusChange}>
          {focused ? <Maximize2 size={17} /> : <Minimize2 size={17} />}<span>专注</span>
        </button>}
        <span className={styles.local}><span />本机保存</span>
        <RefreshButton key={location.pathname + location.search} />
        <button type="button" className={styles.control} aria-label={theme === "light" ? "切换深色主题" : "切换浅色主题"}
          title={theme === "light" ? "切换深色主题" : "切换浅色主题"} onClick={onThemeChange}>
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </div>
    </header>
  );
}

/** Every destination stays visible, including when narrow screens wrap to two rows. */
export function FloatingDock({ focused }: { focused: boolean }) {
  const location = useLocation();
  const destination = activeDestination(location.pathname);
  const activeIndex = workspaceLinks.findIndex(item => item.path === destination);
  const navigation = useRef<HTMLElement>(null);
  const selection = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const root = navigation.current!, indicator = selection.current!;
    const links = [...root.querySelectorAll<HTMLAnchorElement>("a")];
    const update = () => {
      const target = links[activeIndex];
      if (!target) return;
      // Layout offsets exclude press transforms and work across wrapped rows.
      Object.assign(indicator.style, {
        width: `${target.offsetWidth}px`, height: `${target.offsetHeight}px`,
        transform: `translate3d(${target.offsetLeft}px, ${target.offsetTop}px, 0)`,
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    links.forEach(link => observer.observe(link));
    return () => observer.disconnect();
  }, [activeIndex]);
  return (
    <div className={styles.dockPosition} data-floating-dock data-compact={focused}>
      <nav ref={navigation} aria-label="主要导航" className={styles.dock} style={{ "--dock-index": activeIndex } as CSSProperties}>
        <span ref={selection} className={styles.selection} data-visible={activeIndex >= 0} aria-hidden="true" />
        {workspaceLinks.map(({ path, label, short, icon: Icon }) => <Link key={path} to={path}
          aria-label={label} title={label} aria-current={destination === path ? "page" : undefined} className={styles.destination}>
          <Icon size={20} strokeWidth={1.7} /><span>{short}</span>
        </Link>)}
      </nav>
    </div>
  );
}
