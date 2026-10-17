import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import {
  BookOpen, Box, Braces, Check, Code2, Compass, Ellipsis,
  FolderHeart, GraduationCap, Home, Maximize2, Minimize2, Moon,
  Settings2, Sun, X,
} from "lucide-react";
import { RefreshButton } from "./RefreshButton";
import { useDialogFocus } from "./useDialogFocus";
import { usePresence } from "./motion";
import { useMediaQuery } from "./useMediaQuery";
import styles from "../styles/FloatingChrome.module.css";

export const workspaceLinks = [
  { path: "/", label: "学习概览", short: "概览", icon: Home },
  { path: "/courses", label: "探索课程", short: "课程", icon: Compass },
  { path: "/practice", label: "题库与理论", short: "题库", icon: GraduationCap },
  { path: "/lab/graphics", label: "实时 3D 实验室", short: "实验室", icon: Box },
  { path: "/compare", label: "跨语言对照", detail: "用熟悉的语言理解新概念", icon: Braces },
  { path: "/library", label: "我的收藏与笔记", detail: "找回标记与记录过的内容", icon: FolderHeart },
  { path: "/settings", label: "设置与数据", detail: "导入、导出与本机学习记录", icon: Settings2 },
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

/** A stable, thumb-reachable navigation. Secondary destinations open a small sheet. */
export function FloatingDock({ finished, focused, onMenuChange }: {
  finished: number;
  focused: boolean;
  onMenuChange: (open: boolean) => void;
}) {
  const location = useLocation();
  const destination = activeDestination(location.pathname);
  const secondary = workspaceLinks.slice(4);
  const secondaryActive = secondary.some(item => item.path === destination);
  const activeIndex = secondaryActive ? 4 : workspaceLinks.slice(0, 4).findIndex(item => item.path === destination);
  const [open, setOpen] = useState(false);
  const present = usePresence(open);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const visible = open || (!reduced && present);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDialogFocus(open, dialog, trigger, close);
  useEffect(() => { onMenuChange(open); }, [open, onMenuChange]);
  useEffect(() => { close(); }, [location.pathname, close]);
  // The sheet stays usable through a resize; its contents do not depend on width.
  return <>
    <div className={styles.dockPosition} data-floating-dock data-compact={focused} inert={open || undefined}>
      <nav aria-label="主要导航" className={styles.dock} style={{ "--dock-index": open ? 4 : Math.max(0, activeIndex) } as CSSProperties}>
        <span className={styles.selection} data-visible={open || activeIndex >= 0} aria-hidden="true" />
        {workspaceLinks.slice(0, 4).map(({ path, label, short, icon: Icon }) => <Link key={path} to={path}
          aria-label={label} title={label} aria-current={destination === path ? "page" : undefined} className={styles.destination}>
          <Icon size={20} strokeWidth={1.7} /><span>{short}</span>
        </Link>)}
        <button ref={trigger} type="button" className={styles.destination} aria-label="更多导航" title="对照、收藏与设置"
          aria-haspopup="dialog" aria-expanded={open} aria-controls="workspace-more" aria-pressed={secondaryActive || open}
          onClick={() => setOpen(true)}><Ellipsis size={21} /><span>更多{secondaryActive && <i />}</span></button>
      </nav>
    </div>
    {visible && createPortal(<div className={styles.menuLayer} data-closing={!open} inert={!open || undefined} aria-hidden={!open || undefined}>
      <button className={styles.backdrop} type="button" tabIndex={-1} aria-label="关闭更多导航" onClick={close} />
      <div ref={dialog} id="workspace-more" role="dialog" aria-modal="true" aria-label="更多导航" className={styles.sheet}>
        <div className={styles.sheetHeading}><div><small>YOUR WORKSPACE</small><h2>更多学习工具</h2></div>
          <button type="button" data-dialog-close className={styles.control} aria-label="关闭更多导航" onClick={close}><X size={18} /></button>
        </div>
        <nav aria-label="更多学习工具">{secondary.map(({ path, label, detail, icon: Icon }) => <Link key={path} to={path}
          aria-label={label}
          aria-current={destination === path ? "page" : undefined} onClick={() => {
            close();
            requestAnimationFrame(() => document.getElementById("main")?.focus({ preventScroll: true }));
          }}><span className={styles.toolIcon}><Icon size={20} /></span><span>{label}<small>{detail}</small></span>
          {destination === path && <Check size={16} />}
        </Link>)}</nav>
        <div className={styles.progress}><BookOpen size={16} /><span>已完成 <strong>{finished}</strong> / 288 节课程</span><small>保存在本机</small></div>
      </div>
    </div>, document.body)}
  </>;
}
