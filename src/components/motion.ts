import { useEffect, useState } from "react";
/** Keep a dismissing surface mounted until its CSS exit transition completes. */
export function usePresence(open: boolean, duration = 220) {
  const [present, setPresent] = useState(open);
  useEffect(() => {
    if (open) {
      setPresent(true);
      return;
    }
    const timer = setTimeout(() => setPresent(false), duration);
    return () => clearTimeout(timer);
  }, [open, duration]);
  return present || open;
}
