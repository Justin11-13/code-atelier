import { useLanguage } from "../language";
import { useId, type RefObject } from "react";
import { createPortal } from "react-dom";
import { LoaderCircle, GraduationCap } from "lucide-react";
import { useDraggableLauncher } from "./useDraggableLauncher";
import styles from "../styles/AssistantLauncher.module.css";

export function AssistantLauncher({ buttonRef, open, busy, unread, onOpen }: {
  buttonRef: RefObject<HTMLButtonElement | null>;
  open: boolean;
  busy: boolean;
  unread: boolean;
  onOpen: () => void;
}) {
  const { tr } = useLanguage();
  const hint = useId();
  const { shouldOpen, ...gestures } = useDraggableLauncher(buttonRef, onOpen);
  return createPortal(
    <button
      ref={buttonRef}
      type="button"
      data-assistant-root
      data-open={open}
      data-state={busy ? "busy" : unread ? "unread" : "ready"}
      className={styles.orb}
      aria-label={tr("打开 AI 助教")}
      aria-describedby={hint}
      aria-haspopup="dialog"
      aria-expanded={open}
      {...gestures}
      onClick={(event) => { if (shouldOpen(event.detail)) onOpen(); }}
    >
      <span className={styles.face} aria-hidden="true">
        {busy ? <LoaderCircle className={styles.spinner} size={21} /> : <GraduationCap size={21} strokeWidth={1.7} />}
        <span>{tr("助教")}</span>
      </span>
      {(busy || unread) && <span className={styles.dot} aria-hidden="true" />}
      <span className={styles.hint} id={hint}>
        <strong>{busy ? tr("AI 正在回答") : unread ? tr("AI 回答已就绪") : tr("AI 助教")}</strong>
        <span>{tr("拖动移动 · 点击提问")}</span>
        <span className={styles.keyboard}>{tr("方向键微调 · Home 复位")}</span>
      </span>
    </button>, document.body,
  );
}
