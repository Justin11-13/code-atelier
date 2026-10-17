import { useLayoutEffect, useRef, type RefObject, type PointerEvent, type KeyboardEvent } from "react";
const key = "atelier-assistant-position";
export function useFloatingWindow(panel: RefObject<HTMLElement | null>, enabled: boolean) {
  const position = useRef({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const frame = useRef(0);
  const clamp = (x: number, y: number) => ({ x: Math.max(8, Math.min(innerWidth - (panel.current?.offsetWidth ?? 460) - 8, x)), y: Math.max(8, Math.min(innerHeight - (panel.current?.offsetHeight ?? 600) - 8, y)) });
  const paint = () => { if (panel.current) panel.current.style.transform = `translate3d(${position.current.x}px,${position.current.y}px,0)`; };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(position.current)); } catch { /* Position is optional. */ } };
  useLayoutEffect(() => {
    if (!enabled) { if (panel.current) panel.current.style.transform = ""; return; }
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key) ?? "null"); } catch { /* Use the default corner. */ }
    position.current = clamp(Number.isFinite(saved?.x) ? saved.x : innerWidth - 488, Number.isFinite(saved?.y) ? saved.y : 88);
    paint();
    const resize = () => { position.current = clamp(position.current.x, position.current.y); paint(); };
    window.addEventListener("resize", resize);
    return () => { window.removeEventListener("resize", resize); if (frame.current) cancelAnimationFrame(frame.current); drag.current = null; };
  }, [enabled]);
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!enabled || event.button !== 0 || (event.target as Element).closest("button,input,select,a")) return;
      event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { x: event.clientX, y: event.clientY, startX: position.current.x, startY: position.current.y };
      panel.current?.setAttribute("data-dragging", "true");
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!drag.current) return;
      position.current = clamp(drag.current.startX + event.clientX - drag.current.x, drag.current.startY + event.clientY - drag.current.y);
      if (!frame.current) frame.current = requestAnimationFrame(() => { frame.current = 0; paint(); });
    },
    onPointerUp: () => { if (!drag.current) return; drag.current = null; panel.current?.removeAttribute("data-dragging"); paint(); save(); },
    onPointerCancel: () => { drag.current = null; panel.current?.removeAttribute("data-dragging"); paint(); save(); },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (!enabled || event.target !== event.currentTarget) return;
      const delta = event.shiftKey ? 50 : 20;
      const moves: Record<string, number[]> = { ArrowLeft: [-delta,0], ArrowRight: [delta,0], ArrowUp: [0,-delta], ArrowDown: [0,delta] };
      if (moves[event.key]) { event.preventDefault(); position.current = clamp(position.current.x + moves[event.key][0],position.current.y + moves[event.key][1]); paint(); save(); }
    },
    reset: () => { position.current = clamp(innerWidth - 488, 88); paint(); save(); },
  };
}
