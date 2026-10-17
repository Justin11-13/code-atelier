import { memo, useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Copy,
  Terminal,
  BookOpen,
} from "lucide-react";
import type { Course, LearningTrack } from "../content/types";
import { getCachedCourse, loadCourse, subscribeCourseUpdates } from "../content/loader";
import { useStore } from "../store/Store";
import styles from "../styles/App.module.css";
import { SyntaxCode } from "./SyntaxCode";
export function download(name: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.hidden = true;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // A busy renderer or the native save dialog may start reading the Blob later.
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export function useCourse(id: string) {
  const [state, setState] = useState<{
    id: string;
    course?: Course;
    error?: string;
  }>(() => ({ id, course: getCachedCourse(id) }));
  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeCourseUpdates(updatedId => {
      if (active && updatedId === id) setState({ id, course: getCachedCourse(id) });
    });
    loadCourse(id)
      .then((course) => {
        if (active) setState({ id, course });
      })
      .catch((error) => {
        if (active) setState({ id, error: String(error) });
      });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [id]);
  return state.id === id ? state : { id, course: getCachedCourse(id) };
}
export function CourseStatus({ error }: { error?: string }) {
  return (
    <div className={styles.empty}>
      <BookOpen size={32} />
      <h2>{error ? "课程暂时无法读取" : "正在打开课程"}</h2>
      <p>{error ?? "课程按需载入，你的草稿会保留在本机。"}</p>
      {error && (
        <button className="button" onClick={() => location.reload()}>
          重新加载
        </button>
      )}
    </div>
  );
}
export function TrackMark({
  track,
  large = false,
}: {
  track: LearningTrack;
  large?: boolean;
}) {
  return (
    <span
      className={`${styles.trackMark} ${large ? styles.largeMark : ""}`}
      style={{ "--track": track.color } as CSSProperties}
    >
      {track.short}
    </span>
  );
}
export function TrackCard({ track }: { track: LearningTrack }) {
  const { data } = useStore();
  const records = Object.entries(data.lessons).filter(([id]) =>
    id.startsWith(`${track.id}-`),
  );
  const passed = records.filter(([, r]) => r.completion === "passed").length;
  const self = records.filter(([, r]) => r.completion === "self").length;
  return (
    <Link className={styles.trackCard} to={`/tracks/${track.id}`}>
      <div className={styles.cardTop}>
        <TrackMark track={track} />
        <span className={styles.smallBadge}>
          {track.runtime === "local" ? (
            <Terminal size={12} />
          ) : (
            <span className={styles.liveDot} />
          )}{" "}
          {track.runtime === "local" ? "本地实战" : "在线运行"}
        </span>
        <ArrowUpRight className={styles.cardArrow} size={19} />
      </div>
      <h3>{track.name}</h3>
      <p>{track.description}</p>
      <div className={styles.cardMeta}>
        <span>24 节课程</span>
        <span>2 个项目</span>
        {track.rank && track.rank <= 10 && (
          <span>TOP {String(track.rank).padStart(2, "0")}</span>
        )}
      </div>
      <div className={styles.progress}>
        <span style={{ width: `${((passed + self) / 24) * 100}%` }} />
      </div>
      <div className={styles.cardFoot}>
        <span>
          {passed + self === 0
            ? "准备好，从这里开始"
            : `${passed} 自动通过 · ${self} 自评完成`}
        </span>
        <ArrowRight size={15} />
      </div>
    </Link>
  );
}
export const CodeBlock = memo(function CodeBlock({
  code,
  label = "示例代码",
  language,
}: {
  code: string;
  label?: string;
  language?: string;
}) {
  const [copied, setCopied] = useState("");
  return (
    <div className={styles.codeBlock}>
      <div>
        <span>{language ? `${language} · ${label}` : label}</span>
        <button
          aria-label={`复制${label}`}
          data-motion-feedback={copied === "已复制" ? "success" : undefined}
          onClick={() => {
            navigator.clipboard
              .writeText(code)
              .then(() => setCopied("已复制"))
              .catch(() => setCopied("复制不可用，请选取代码"));
          }}
        >
          {copied === "已复制" ? <Check size={14} /> : <Copy size={14} />}{" "}
          {copied || "复制"}
        </button>
      </div>
      <pre tabIndex={0} aria-label={`${label}内容`}>
        <SyntaxCode code={code} language={language} />
      </pre>
    </div>
  );
});
