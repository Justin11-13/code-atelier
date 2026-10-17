import { useEffect, useRef, useState } from "react";
import MonacoEditor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import EditorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import TypeScriptWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";
import styles from "../styles/Editor.module.css";
import { installLearningTokenizers } from "./editor-languages";
import { registerEditor } from "../assistant/editor-context";
installLearningTokenizers();
self.MonacoEnvironment = {
  getWorker: (_id, label) =>
    label === "typescript" || label === "javascript"
      ? new TypeScriptWorker()
      : new EditorWorker(),
};
loader.config({ monaco });
// Keep token colors and Monaco chrome in the same palette as the reading pane.
monaco.editor.defineTheme("atelier-ice", {
  base: "vs",
  inherit: true,
  rules: [
    { token: "", foreground: "303D50" },
    { token: "comment", foreground: "65758A", fontStyle: "italic" },
    { token: "keyword", foreground: "9B2F83" },
    { token: "string", foreground: "B04331" },
    { token: "number", foreground: "8B641E" },
    { token: "type", foreground: "6946A8" },
    { token: "predefined", foreground: "006C94" },
    { token: "function", foreground: "00776C" },
    { token: "property", foreground: "006C94" },
    { token: "delimiter", foreground: "6C829C" },
  ],
  colors: {
    "editor.background": "#F6FAFF",
    "editor.foreground": "#294465",
    "editorLineNumber.foreground": "#99AEC5",
    "editorLineNumber.activeForeground": "#397FBE",
    "editor.lineHighlightBackground": "#EDF5FF",
    "editor.lineHighlightBorder": "#00000000",
    "editor.selectionBackground": "#C8E3FF",
    "editor.inactiveSelectionBackground": "#DEEFFF",
    "editorCursor.foreground": "#1672D4",
    "editorIndentGuide.background1": "#E0EBF7",
    "editorIndentGuide.activeBackground1": "#9CC6ED",
    "editorWidget.background": "#FFFFFF",
    "editorWidget.border": "#D9E8F7",
    "editorSuggestWidget.selectedBackground": "#E5F2FF",
    "editorBracketMatch.background": "#DEEEFF",
    "editorBracketMatch.border": "#99C4EC",
    "scrollbarSlider.background": "#9EBBDA33",
    "scrollbarSlider.hoverBackground": "#9EBBDA66",
    "scrollbarSlider.activeBackground": "#7CA5D088",
  },
});
monaco.editor.defineTheme("atelier-ice-dark", {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "", foreground: "E0E0E0" },
    { token: "comment", foreground: "90979F", fontStyle: "italic" },
    { token: "keyword", foreground: "EE84C0" },
    { token: "string", foreground: "F29B85" },
    { token: "number", foreground: "E1C584" },
    { token: "type", foreground: "C7A7EE" },
    { token: "predefined", foreground: "61C7E8" },
    { token: "function", foreground: "68C7BB" },
    { token: "property", foreground: "61C7E8" },
    { token: "delimiter", foreground: "C9CDD3" },
  ],
  colors: {
    "editor.background": "#141414",
    "editor.foreground": "#E0E0E0",
    "editorLineNumber.foreground": "#787878",
    "editorLineNumber.activeForeground": "#99C8F6",
    "editor.lineHighlightBackground": "#1D1D1D",
    "editor.lineHighlightBorder": "#00000000",
    "editor.selectionBackground": "#274C73",
    "editor.inactiveSelectionBackground": "#2C3035",
    "editorCursor.foreground": "#85C1FF",
    "editorIndentGuide.background1": "#303030",
    "editorIndentGuide.activeBackground1": "#585858",
    "editorWidget.background": "#202020",
    "editorWidget.border": "#383838",
    "editorSuggestWidget.selectedBackground": "#2B3540",
    "editorBracketMatch.background": "#24486C",
    "editorBracketMatch.border": "#608BB4",
    "scrollbarSlider.background": "#7EA5CD33",
    "scrollbarSlider.hoverBackground": "#7EA5CD66",
    "scrollbarSlider.activeBackground": "#7EA5CD88",
  },
});
export default function Editor({
  value,
  onChange,
  language,
  theme,
  label,
  focusRequest = 0,
}: {
  value: string;
  onChange: (value: string) => void;
  language: string;
  theme: string;
  label: string;
  focusRequest?: number;
}) {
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
    <div className={styles.editorSurface} ref={surface}>
      <div className="editorMode">
        <span>
          <span className={styles.editorDot} />
          {small || plain ? "轻量编辑器" : "Monaco Editor"}
        </span>
        {!small && (
          <button className="textButton" onClick={() => setPlain(!plain)}>
            {plain ? "语法编辑器" : "纯文本模式"}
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
        <MonacoEditor
          onMount={(editor) => {
            monacoInput.current = editor;
            if (focusRequest > appliedFocus.current) {
              editor.focus();
              appliedFocus.current = focusRequest;
            }
          }}
          height="clamp(220px, 28vh, 340px)"
          language={language}
          value={value}
          theme={theme === "dark" ? "atelier-ice-dark" : "atelier-ice"}
          onChange={(v) => onChange(v ?? "")}
          loading={<div className={styles.loading}>正在准备代码空间…</div>}
          options={{
            ariaLabel: label,
            fontSize: 14,
            fontFamily: '"Cascadia Code", Consolas, monospace',
            lineHeight: 26,
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 20, bottom: 20 },
            wordWrap: "on",
            tabSize: language === "python" ? 4 : 2,
            renderLineHighlight: "line",
            lineNumbersMinChars: 3,
            glyphMargin: false,
            folding: false,
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            scrollbar: {
              vertical: "hidden",
              horizontal: "hidden",
              verticalScrollbarSize: 0,
              horizontalScrollbarSize: 0,
              alwaysConsumeMouseWheel: false,
            },
            contextmenu: false,
          }}
        />
      )}
      <div className={styles.editorFoot}>
        <span>{language} · UTF-8</span>
        <span>{value.split("\n").length} 行</span>
      </div>
    </div>
  );
}
