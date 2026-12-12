import { useLanguage } from "../language";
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
  const { tr } = useLanguage();
  return (
    <div className={styles.empty}>
      <BookOpen size={32} />
      <h2>{error ? tr("课程暂时无法读取") : tr("正在打开课程")}</h2>
      <p>{error ?? tr("课程按需载入，你的草稿会保留在本机。")}</p>
      {error && (
        <button className="button" onClick={() => location.reload()}>
          {tr("重新加载")}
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
  const { read, tr } = useLanguage();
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
        <h3>{track.name}</h3>
        <span className={styles.smallBadge}>
          {track.runtime === "local" ? (
            <Terminal size={12} />
          ) : (
            <span className={styles.liveDot} />
          )}{" "}
          {track.runtime === "local" ? tr("本地实战") : tr("在线运行")}
        </span>
        <ArrowUpRight className={styles.cardArrow} size={19} />
      </div>
      <p>{read(track.description)}</p>
      <div className={styles.cardMeta}>
        <span>{tr("已学")} {passed + self} {tr("/ 24 课")}</span>
        <span>{tr("2 个实战项目")}</span>
      </div>
      <div className={styles.progress}>
        <span style={{ width: `${((passed + self) / 24) * 100}%` }} />
      </div>
      <div className={styles.cardFoot}>
        <span>
          {passed + self === 0
            ? tr("查看课程目录")
            : tr("{0} 自动通过 · {1} 自评完成", passed, self)}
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
  const { tr } = useLanguage();
  const [copied, setCopied] = useState("");
  return (
    <div className={styles.codeBlock}>
      <div>
        <span>{language ? `${language} · ${tr(label)}` : tr(label)}</span>
        <button
          aria-label={tr("复制{0}", tr(label))}
          data-motion-feedback={copied === "已复制" ? "success" : undefined}
          onClick={() => {
            navigator.clipboard
              .writeText(code)
              .then(() => setCopied("已复制"))
              .catch(() => setCopied("复制不可用，请选取代码"));
          }}
        >
          {copied === "已复制" ? <Check size={14} /> : <Copy size={14} />}{" "}
          {tr(copied || "复制")}
        </button>
      </div>
      <pre tabIndex={0} aria-label={tr("{0}内容", tr(label))}>
        <SyntaxCode code={code} language={language} />
      </pre>
    </div>
  );
});
