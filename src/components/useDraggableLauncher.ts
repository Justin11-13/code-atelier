import { useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

const storageKey = "atelier-assistant-launcher-position";
type Position = { x: number; y: number };
type Drag = Position & { pointerId: number; origin: Position; moved: boolean };

/** Keep the launcher independent of animated page containers and of the chat window. */
export function useDraggableLauncher(button: RefObject<HTMLButtonElement | null>, onActivate: () => void) {
  const position = useRef<Position>({ x: 0, y: 0 });
  const drag = useRef<Drag | null>(null);
  const userPlaced = useRef(false);
  const suppressClick = useRef(false);
  const frame = useRef(0);

  function viewport() {
    const visual = window.visualViewport;
    return { width: visual?.width ?? innerWidth, height: visual?.height ?? innerHeight, left: visual?.offsetLeft ?? 0, top: visual?.offsetTop ?? 0 };
  }
  function clamp(point: Position): Position {
    const view = viewport();
    return {
      x: Math.max(view.left + 8, Math.min(point.x, view.left + view.width - (button.current?.offsetWidth ?? 58) - 8)),
      y: Math.max(view.top + 8, Math.min(point.y, view.top + view.height - (button.current?.offsetHeight ?? 58) - 8)),
    };
  }
  function corner(): Position {
    const view = viewport(), margin = view.width <= 600 ? 16 : 28;
    const dock = document.querySelector<HTMLElement>("[data-floating-dock]")?.getBoundingClientRect();
    const bottom = dock?.height ? Math.min(dock.top, view.top + view.height) : view.top + view.height - 84;
    return clamp({ x: view.left + view.width - 58 - margin, y: bottom - 58 - margin });
  }
  function paint() {
    const element = button.current;
    if (!element) return;
    // Individual translate is separate from the shared button press scale.
    element.style.translate = `${position.current.x}px ${position.current.y}px`;
    element.dataset.hintSide = position.current.x < innerWidth / 2 ? "right" : "left";
    const room = element.dataset.hintSide === "right" ? innerWidth - position.current.x - element.offsetWidth - 20 : position.current.x - 20;
    element.style.setProperty("--hint-room", `${Math.max(80, Math.min(220, room))}px`);
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(position.current)); }
    catch { /* Moving the launcher still works without optional preference storage. */ }
  }
  function settle(cancelled = false) {
    const gesture = drag.current;
    if (!gesture) return;
    drag.current = null;
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
    button.current?.removeAttribute("data-dragging");
    if (gesture.moved) {
      userPlaced.current = true;
      suppressClick.current = true;
      position.current = clamp(position.current);
      paint(); save();
    } else if (cancelled) suppressClick.current = true;
  }

  useLayoutEffect(() => {
    let saved: unknown;
    try { saved = JSON.parse(localStorage.getItem(storageKey) ?? "null"); } catch { /* Start in the default corner. */ }
    const value = saved as Partial<Position> | null;
    userPlaced.current = typeof value?.x === "number" && Number.isFinite(value.x) && typeof value.y === "number" && Number.isFinite(value.y);
    position.current = userPlaced.current ? clamp(value as Position) : corner();
    paint();
    const resize = () => {
      settle(true);
      position.current = userPlaced.current ? clamp(position.current) : corner();
      paint();
    };
    window.addEventListener("resize", resize);
    window.visualViewport?.addEventListener("resize", resize);
    window.visualViewport?.addEventListener("scroll", resize);
    return () => {
      window.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("scroll", resize);
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0; drag.current = null;
    };
  }, []);

  return {
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick.current = false;
      drag.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId, origin: { ...position.current }, moved: false };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      const gesture = drag.current;
      if (!gesture || gesture.pointerId !== event.pointerId) return;
      const x = event.clientX - gesture.x, y = event.clientY - gesture.y;
      if (!gesture.moved && Math.hypot(x, y) < 6) return;
      gesture.moved = true;
      event.preventDefault();
      button.current?.setAttribute("data-dragging", "true");
      position.current = clamp({ x: gesture.origin.x + x, y: gesture.origin.y + y });
      if (!frame.current) frame.current = requestAnimationFrame(() => { frame.current = 0; paint(); });
    },
    onPointerUp(event: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.pointerId !== event.pointerId) return;
      const activate = !drag.current.moved;
      settle();
      // Captured touch pointers do not consistently produce a compatibility
      // click in Chromium. Activate once on pointer-up; click remains for keys/AT.
      suppressClick.current = true;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      if (activate) onActivate();
    },
    onPointerCancel() { settle(true); },
    onLostPointerCapture() { settle(true); },
    onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      const step = event.shiftKey ? 50 : 20;
      const deltas: Record<string, Position> = { ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 }, ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step } };
      if (event.key === "Home") {
        event.preventDefault(); userPlaced.current = false; position.current = corner(); paint();
        try { localStorage.removeItem(storageKey); } catch { /* The reset remains usable. */ }
      } else if (deltas[event.key]) {
        event.preventDefault(); userPlaced.current = true;
        position.current = clamp({ x: position.current.x + deltas[event.key].x, y: position.current.y + deltas[event.key].y });
        paint(); save();
      }
    },
    shouldOpen(detail: number) {
      if (detail !== 0 && suppressClick.current) { suppressClick.current = false; return false; }
      suppressClick.current = false;
      return true;
    },
  };
}
