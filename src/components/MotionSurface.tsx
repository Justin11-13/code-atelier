import {
  createElement, useLayoutEffect, useRef,
  type HTMLAttributes, type ReactNode,
} from "react";
import { animateSurface, motion } from "./motion";

type SurfaceProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  activeKey: string | number | boolean;
  as?: "div" | "nav" | "section";
};

/** The selection moves; the labels and their hit targets stay still. */
export function MotionGroup({ children, activeKey, as = "div", ...props }: SurfaceProps) {
  const root = useRef<HTMLElement>(null);
  const highlight = useRef<HTMLSpanElement>(null);
  const animation = useRef<Animation | undefined>(undefined);
  const positioned = useRef(false);
  useLayoutEffect(() => {
    const group = root.current!, indicator = highlight.current!;
    const update = (animate: boolean) => {
      const selected = group.querySelector<HTMLElement>(':scope > [aria-pressed="true"], :scope > [aria-selected="true"], :scope > [aria-current="page"], :scope > [aria-current="location"]');
      if (!selected || !selected.getClientRects().length) { indicator.style.opacity = "0"; positioned.current = false; return; }
      const from = indicator.getBoundingClientRect();
      animation.current?.cancel();
      const bounds = group.getBoundingClientRect();
      // Layout dimensions ignore a button's temporary press scale or hover transform.
      const target = new DOMRect(bounds.left + group.clientLeft + selected.offsetLeft - group.scrollLeft,
        bounds.top + group.clientTop + selected.offsetTop - group.scrollTop, selected.offsetWidth, selected.offsetHeight);
      Object.assign(indicator.style, {
        left: `${target.left - bounds.left - group.clientLeft + group.scrollLeft}px`,
        top: `${target.top - bounds.top - group.clientTop + group.scrollTop}px`,
        width: `${target.width}px`, height: `${target.height}px`, opacity: "1",
      });
      if (animate && positioned.current && from.width && target.width) {
        animation.current = animateSurface(indicator, [
          { transform: `translate(${from.left - target.left}px, ${from.top - target.top}px) scale(${from.width / target.width}, ${from.height / target.height})` },
          { transform: "translate(0, 0) scale(1)" },
        ]);
      }
      positioned.current = true;
    };
    update(true);
    const geometry = () => [...group.children].filter(child => child !== indicator).map(child => {
      const item = child as HTMLElement;
      return [item.offsetLeft, item.offsetTop, item.offsetWidth, item.offsetHeight].join(":");
    }).join("|");
    let previousGeometry = geometry();
    const resize = new ResizeObserver(() => {
      const current = geometry();
      if (current !== previousGeometry) { previousGeometry = current; update(false); }
    });
    resize.observe(group);
    for (const child of group.children) if (child !== indicator) resize.observe(child);
    return () => resize.disconnect();
  }, [activeKey]);
  useLayoutEffect(() => () => animation.current?.cancel(), []);
  return createElement(as, { ...props, ref: root, "data-motion-group": "" },
    <span ref={highlight} data-motion-indicator aria-hidden="true" />, children);
}

/** Replace a panel's contents without remounting an editor or losing focus. */
export function MotionContent({ children, activeKey, as = "div", ...props }: SurfaceProps) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const animation = animateSurface(root.current!, [
      { opacity: 0.6, translate: "0 4px" }, { opacity: 1, translate: "0 0" },
    ], motion.quick);
    return () => animation?.cancel();
  }, [activeKey]);
  return createElement(as, { ...props, ref: root, "data-motion-content": "" }, children);
}

/** Filtered items retain their identity while the remaining rows settle in place. */
export function MotionList({ children, activeKey, as = "div", ...props }: SurfaceProps) {
  const root = useRef<HTMLElement>(null);
  const positions = useRef(new Map<string, DOMRect>());
  const animations = useRef<Animation[]>([]);
  useLayoutEffect(() => {
    const list = root.current!;
    const next = new Map<string, DOMRect>();
    const items = [...list.children].filter((element): element is HTMLElement => element instanceof HTMLElement);
    // Read every layout and interrupted position before starting any new animation.
    const measurements = items.map((element, index) => {
      const key = element.dataset.motionKey ?? element.getAttribute("href") ?? String(index);
      const previous = positions.current.get(key);
      const translate = getComputedStyle(element).translate.split(" ").map(value => Number.parseFloat(value) || 0);
      return { element, key, previous, translate, bounds: element.getBoundingClientRect(),
        local: new DOMRect(element.offsetLeft, element.offsetTop, element.offsetWidth, element.offsetHeight) };
    });
    animations.current.forEach(animation => animation.cancel());
    animations.current = [];
    measurements.forEach(({ element, key, previous, translate, bounds, local }) => {
      next.set(key, local);
      if (bounds.bottom < 0 || bounds.top > innerHeight) return;
      const animation = previous
        ? animateSurface(element, [{ translate: `${previous.x + translate[0] - local.x}px ${previous.y + (translate[1] ?? 0) - local.y}px` }, { translate: "0 0" }])
        : animateSurface(element, [{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], motion.quick);
      if (animation) animations.current.push(animation);
    });
    positions.current = next;
  }, [activeKey]);
  useLayoutEffect(() => {
    const reset = () => { positions.current.clear(); animations.current.forEach(animation => animation.cancel()); };
    window.addEventListener("resize", reset);
    return () => { window.removeEventListener("resize", reset); animations.current.forEach(animation => animation.cancel()); };
  }, []);
  return createElement(as, { ...props, ref: root, "data-motion-list": "" }, children);
}
