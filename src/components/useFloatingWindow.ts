import { useLayoutEffect, useRef, type RefObject, type PointerEvent, type KeyboardEvent } from "react";
const key = "atelier-assistant-position", sizeKey = "atelier-assistant-size";
type Geometry = { x: number; y: number; width: number; height: number };
type Corner = "se" | "sw";
type Gesture = { pointerId: number; x: number; y: number; start: Geometry; corner?: Corner };
export function useFloatingWindow(panel: RefObject<HTMLElement | null>, enabled: boolean, onGestureStart?: () => DOMRect | undefined) {
  const geometry = useRef<Geometry>({ x: 0, y: 0, width: 470, height: 700 });
  const gesture = useRef<Gesture | null>(null), frame = useRef(0);
  const clamp = (value: Geometry): Geometry => {
    const width = Math.min(innerWidth - 16, Math.max(Math.min(360, innerWidth - 16), value.width));
    const height = Math.min(innerHeight - 16, Math.max(Math.min(360, innerHeight - 16), value.height));
    return { width, height, x: Math.max(8, Math.min(innerWidth - width - 8, value.x)), y: Math.max(8, Math.min(innerHeight - height - 8, value.y)) };
  };
  const paint = () => {
    if (!panel.current) return;
    const { x, y, width, height } = geometry.current;
    Object.assign(panel.current.style, { width: `${width}px`, height: `${height}px`, transform: `translate3d(${x}px,${y}px,0)` });
  };
  const schedule = () => { if (!frame.current) frame.current = requestAnimationFrame(() => { frame.current = 0; paint(); }); };
  const beginGesture = () => {
    const bounds = onGestureStart?.();
    if (bounds) {
      geometry.current = clamp({ x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height });
      paint();
    }
  };
  const save = () => {
    try { const { x, y, width, height } = geometry.current; localStorage.setItem(key, JSON.stringify({ x, y })); localStorage.setItem(sizeKey, JSON.stringify({ width, height })); }
    catch { /* Geometry remains usable without preference storage. */ }
  };
  const finish = () => {
    if (!gesture.current) return;
    gesture.current = null;
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
    panel.current?.removeAttribute("data-dragging"); panel.current?.removeAttribute("data-resizing");
    paint(); save();
  };
  const resizeBy = (start: Geometry, corner: Corner, dx: number, dy: number) => {
    const left = corner === "sw";
    const maxWidth = left ? start.x + start.width - 8 : innerWidth - start.x - 8;
    const maxHeight = innerHeight - start.y - 8;
    const width = Math.max(Math.min(360, maxWidth), Math.min(maxWidth, start.width + (left ? -dx : dx)));
    const height = Math.max(Math.min(360, maxHeight), Math.min(maxHeight, start.height + dy));
    geometry.current = clamp({ width, height, x: left ? start.x + start.width - width : start.x, y: start.y });
  };
  useLayoutEffect(() => {
    if (!enabled) { if (panel.current) Object.assign(panel.current.style, { transform: "", width: "", height: "" }); return; }
    let saved, size;
    try { saved = JSON.parse(localStorage.getItem(key) ?? "null"); size = JSON.parse(localStorage.getItem(sizeKey) ?? "null"); } catch { /* Start in the default corner. */ }
    const width = Number.isFinite(size?.width) && size.width > 0 ? size.width : 470;
    const height = Number.isFinite(size?.height) && size.height > 0 ? size.height : Math.min(700, innerHeight - 32);
    geometry.current = clamp({ width, height, x: Number.isFinite(saved?.x) ? saved.x : innerWidth - width - 18, y: Number.isFinite(saved?.y) ? saved.y : 88 });
    paint();
    const resize = () => { finish(); geometry.current = clamp(geometry.current); paint(); };
    window.addEventListener("resize", resize);
    return () => { window.removeEventListener("resize", resize); if (frame.current) cancelAnimationFrame(frame.current); frame.current = 0; gesture.current = null; panel.current?.removeAttribute("data-dragging"); panel.current?.removeAttribute("data-resizing"); };
  }, [enabled]);
  const move = (event: PointerEvent<HTMLElement>) => {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.x, dy = event.clientY - current.y;
    if (current.corner) resizeBy(current.start, current.corner, dx, dy);
    else geometry.current = clamp({ ...current.start, x: current.start.x + dx, y: current.start.y + dy });
    schedule();
  };
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!enabled || !event.isPrimary || event.button !== 0 || (event.target as Element).closest("button,input,select,a")) return;
      beginGesture();
      event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId);
      gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, start: { ...geometry.current } };
      panel.current?.setAttribute("data-dragging", "true");
    },
    onPointerMove: move,
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (!enabled || event.target !== event.currentTarget) return;
      const step = event.shiftKey ? 50 : 20;
      const moves: Record<string, number[]> = { ArrowLeft: [-step,0], ArrowRight: [step,0], ArrowUp: [0,-step], ArrowDown: [0,step] };
      if (moves[event.key]) { event.preventDefault(); geometry.current = clamp({ ...geometry.current, x: geometry.current.x + moves[event.key][0], y: geometry.current.y + moves[event.key][1] }); paint(); save(); }
    },
    resizeHandlers: (corner: Corner) => ({
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (!enabled || !event.isPrimary || event.button !== 0) return;
        beginGesture();
        event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId);
        gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, start: { ...geometry.current }, corner };
        panel.current?.setAttribute("data-resizing", "true");
      },
      onPointerMove: move, onPointerUp: finish, onPointerCancel: finish, onLostPointerCapture: finish,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const step = event.shiftKey ? 50 : 20;
        const changes: Record<string, number[]> = { ArrowLeft: [-step,0], ArrowRight: [step,0], ArrowUp: [0,-step], ArrowDown: [0,step] };
        if (!enabled || !changes[event.key]) return;
        event.preventDefault(); event.stopPropagation();
        const [dx, dy] = changes[event.key];
        resizeBy(geometry.current, corner, corner === "sw" ? -dx : dx, dy); paint(); save();
      },
    }),
    reset: () => { geometry.current = clamp({ x: innerWidth - 488, y: 88, width: 470, height: Math.min(700, innerHeight - 32) }); paint(); save(); },
  };
}
