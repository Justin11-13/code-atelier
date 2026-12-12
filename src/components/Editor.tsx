import { useLanguage } from "../language";
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";
import type * as monaco from "monaco-editor";
import styles from "../styles/Editor.module.css";
import { registerEditor } from "../assistant/editor-context";
const MonacoSurface = lazy(() => import("./MonacoSurface"));
export default function Editor({
  value,
  onChange,
  language,
  theme,
  label,
  focusRequest = 0,
  heading,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  language: string;
  theme: string;
  label: string;
  focusRequest?: number;
  heading?: string;
  compact?: boolean;
}) {
  const { tr } = useLanguage();
  const [small, setSmall] = useState(
    () => matchMedia("(max-width: 600px)").matches,
  );
  const [plain, setPlain] = useState(false);
  const plainInput = useRef<HTMLTextAreaElement>(null);
  const monacoInput = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const appliedFocus = useRef(0);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => { if (surface.current) return registerEditor(surface.current, { code: value, language, label }); }, [value, language, label]);
  useEffect(() => {
    if (focusRequest <= appliedFocus.current) return;
    const input = small || plain ? plainInput.current : monacoInput.current;
    if (input) {
      input.focus();
      appliedFocus.current = focusRequest;
    }
  }, [focusRequest, small, plain]);
  useEffect(() => {
    const query = matchMedia("(max-width: 600px)");
    const update = () => setSmall(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return (
    <div className={`${styles.editorSurface} ${compact ? styles.compact : ""}`} ref={surface} data-code-editor
      style={compact ? { "--code-content-height": `${Math.min(240, (value.split("\n").length + 1) * 26 + 24)}px` } as CSSProperties : undefined}>
      <div className="editorMode">
        <span>
          {heading && <strong className={styles.editorTitle}>{heading}</strong>}
          <span className={styles.editorDot} />
          {small || plain ? tr("轻量编辑器") : "Monaco Editor"}
        </span>
        {!small && (
          <button className="textButton" onClick={() => setPlain(!plain)}>
            {plain ? tr("语法编辑器") : tr("纯文本模式")}
          </button>
        )}
      </div>
      {small || plain ? (
        <textarea
          ref={plainInput}
          aria-label={label}
          className="plainEditor"
          value={value}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <Suspense fallback={<div className={styles.loading}>{tr("正在准备代码空间…")}</div>}>
          <MonacoSurface
            onMount={(editor) => {
              monacoInput.current = editor;
              if (focusRequest > appliedFocus.current) {
                editor.focus();
                appliedFocus.current = focusRequest;
              }
            }}
            value={value}
            onChange={onChange}
            language={language}
            theme={theme}
            label={label}
            height={compact ? "var(--workbench-code-height, clamp(220px, 28vh, 340px))" : undefined}
          />
        </Suspense>
      )}
      <div className={styles.editorFoot}>
        <span>{language} · UTF-8</span>
        <span>{value.split("\n").length} {tr("行")}</span>
      </div>
    </div>
  );
}
