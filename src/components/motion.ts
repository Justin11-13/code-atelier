import { useEffect, useState } from "react";
import { useMediaQuery } from "./useMediaQuery";
import { flushSync } from "react-dom";

export const motion = {
  quick: 160,
  settle: 280,
  exit: 220,
  ease: "cubic-bezier(.22, 1, .36, 1)",
} as const;

/** Native animations share one preference and never hold up the actual action. */
export function animateSurface(element: HTMLElement, frames: Keyframe[], duration: number = motion.settle) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const animation = element.animate(frames, { duration, easing: motion.ease });
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const cancel = () => { if (preference.matches) animation.cancel(); };
  const clean = () => preference.removeEventListener("change", cancel);
  preference.addEventListener("change", cancel);
  animation.addEventListener("finish", clean, { once: true });
  animation.addEventListener("cancel", clean, { once: true });
  return animation;
}

/** FLIP translates one surface rather than laying out the whole editor on every frame. */
const layoutAnimations = new WeakMap<HTMLElement, Animation>();
export function changeLayout(element: HTMLElement | null, change: () => void) {
  if (!element) { change(); return; }
  const before = element.getBoundingClientRect();
  layoutAnimations.get(element)?.cancel();
  flushSync(change);
  const after = element.getBoundingClientRect();
  if (before.x !== after.x || before.y !== after.y) {
    const animation = animateSurface(element, [{ translate: `${before.x - after.x}px ${before.y - after.y}px` }, { translate: "0 0" }]);
    if (animation) layoutAnimations.set(element, animation);
  }
}

/** Keep a dismissing surface mounted until its CSS exit transition completes. */
export function usePresence(open: boolean, duration: number = motion.exit) {
  const [present, setPresent] = useState(open);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  useEffect(() => {
    if (open) {
      setPresent(true);
      return;
    }
    if (reduced) {
      setPresent(false);
      return;
    }
    const timer = setTimeout(() => setPresent(false), duration);
    return () => clearTimeout(timer);
  }, [open, duration, reduced]);
  return open || (!reduced && present);
}
