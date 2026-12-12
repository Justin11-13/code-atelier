import { useLanguage } from "../language";
import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Box, Braces, Terminal, LibraryBig,
  FolderHeart, GraduationCap, Home, Maximize2, Minimize2,
  Settings2,
} from "lucide-react";
import { RefreshButton } from "./RefreshButton";
import styles from "../styles/FloatingChrome.module.css";

export const workspaceLinks = [
  { path: "/", label: "学习概览", short: "概览", icon: Home },
  { path: "/courses", label: "探索课程", short: "课程", icon: LibraryBig },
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

export function FloatingHeader({ title, workbench, focused, onFocusChange }: {
  title: string;
  workbench: boolean;
  focused: boolean;
  onFocusChange: () => void;
}) {
  const { tr, mode, changeMode } = useLanguage();
  const location = useLocation();
  return (
    <header className={styles.header} data-floating-header data-compact={focused}>
      <Link className={styles.brand} to="/" aria-label={tr("Code Atelier · 学习概览")}>
        <span className={styles.brandMark}><Terminal size={23} strokeWidth={2.5} /></span>
        <span>Code Atelier</span>
      </Link>
      <div className={styles.context} aria-label={tr("当前位置")}>{title}</div>
      <div className={styles.actions}>
        <select className={styles.language} aria-label="语言 / Language" value={mode} onChange={e => {
          const value = e.currentTarget.value;
          if (value === "zh" || value === "dual" || value === "en") changeMode?.(value);
        }}>
          <option value="zh">中文</option>
          <option value="en">English</option>
          <option value="dual">中英对照</option>
        </select>
        {workbench && <button type="button" className={styles.control} aria-label={tr("专注模式")} aria-pressed={focused}
          title={focused ? tr("退出专注模式") : tr("专注模式，精简导航")} onClick={onFocusChange}>
          {focused ? <Maximize2 size={17} /> : <Minimize2 size={17} />}<span>{tr("专注")}</span>
        </button>}
        <span className={styles.local}><span />{tr("本机保存")}</span>
        <RefreshButton key={location.pathname + location.search} />
      </div>
    </header>
  );
}

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const links = [...event.currentTarget.querySelectorAll<HTMLAnchorElement>("a")];
  const index = links.findIndex(link => link === event.target);
  if (index < 0) return;
  let target: number;
  switch (event.key) {
    case "ArrowLeft": target = (index + links.length - 1) % links.length; break;
    case "ArrowRight": target = (index + 1) % links.length; break;
    case "Home": target = 0; break;
    case "End": target = links.length - 1; break;
    default: return;
  }
  event.preventDefault();
  links[target].focus({ preventScroll: true });
}

/** Every destination stays visible, including when narrow screens wrap to two rows. */
export function FloatingDock({ focused }: { focused: boolean }) {
  const { tr } = useLanguage();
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
      <nav ref={navigation} onKeyDown={moveFocus} aria-label={tr("主要导航")} className={styles.dock} style={{ "--dock-index": activeIndex } as CSSProperties}>
        <span ref={selection} className={styles.selection} data-visible={activeIndex >= 0} aria-hidden="true" />
        {workspaceLinks.map(({ path, label, short, icon: Icon }) => <Link key={path} to={path}
          aria-label={tr(label)} title={tr(label)} aria-current={destination === path ? "page" : undefined} className={styles.destination}>
          <Icon size={19} strokeWidth={1.8} />
          <span><b className={styles.fullLabel}>{tr(label)}</b><b className={styles.shortLabel}>{tr(short)}</b></span>
        </Link>)}
      </nav>
    </div>
  );
}
