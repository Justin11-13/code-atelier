import { useLanguage } from "../language";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Type } from "lucide-react";
import styles from "../styles/Lesson.module.css";
import { MotionGroup } from "./MotionSurface";
const sections = [
  ["lesson-concept", "讲解"],
  ["lesson-walkthrough", "拆解"],
  ["lesson-theory", "Theory"],
  ["lesson-exercise", "练习"],
  ["lesson-quiz", "检查"],
  ["lesson-notes", "笔记"],
] as const;
export function LessonSectionNav({
  size,
  onSizeChange,
}: {
  size: number;
  onSizeChange: (size: number) => void;
}) {
  const { tr } = useLanguage();
  const [current, setCurrent] = useState<string>(sections[0][0]);
  const readingMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setCurrent(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -60% 0px", threshold: 0 },
    );
    sections.forEach(([id]) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    const outside = (event: PointerEvent) => {
      if (
        readingMenu.current &&
        !readingMenu.current.contains(event.target as Node)
      )
        readingMenu.current.open = false;
    };
    document.addEventListener("pointerdown", outside);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  return (
    <nav className={styles.sectionNav} aria-label={tr("本课阅读导航")}>
      <MotionGroup activeKey={current}>
        {sections.map(([id, label]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={current === id ? "location" : undefined}
            onClick={(event) => {
              event.preventDefault();
              setCurrent(id);
              const target = document.getElementById(id);
              target?.focus({ preventScroll: true });
              target?.scrollIntoView({
                block: "start",
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            }}
          >
            {tr(label)}
          </a>
        ))}
      </MotionGroup>
      <details
        ref={readingMenu}
        className={styles.readingSettings}
        onKeyDown={(event) => {
          if (event.key === "Escape" && readingMenu.current?.open) {
            event.preventDefault();
            event.stopPropagation();
            readingMenu.current.open = false;
            readingMenu.current.querySelector("summary")?.focus();
          }
        }}
      >
        <summary aria-label={tr("阅读字号设置")} title={tr("调整阅读字号")}>
          <Type size={16} />
          <span>{size}</span>
        </summary>
        <div role="group" aria-label={tr("调整阅读字号")}>
          <span>{tr("阅读字号")}</span>
          <button
            aria-label={tr("减小阅读字号")}
            disabled={size <= 14}
            onClick={() => onSizeChange(size - 1)}
          >
            <Minus size={15} />
          </button>
          <output aria-live="polite">{size}</output>
          <button
            aria-label={tr("增大阅读字号")}
            disabled={size >= 20}
            onClick={() => onSizeChange(size + 1)}
          >
            <Plus size={15} />
          </button>
        </div>
      </details>
    </nav>
  );
}
