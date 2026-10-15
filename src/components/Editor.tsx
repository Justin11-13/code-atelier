import { useEffect, useState } from "react";
import MonacoEditor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import EditorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import TypeScriptWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";
self.MonacoEnvironment = {
  getWorker: (_id, label) =>
    label === "typescript" || label === "javascript"
      ? new TypeScriptWorker()
      : new EditorWorker(),
};
loader.config({ monaco });
export default function Editor({
  value,
  onChange,
  language,
  theme,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  language: string;
  theme: string;
  label: string;
}) {
  const [small, setSmall] = useState(
    () => matchMedia("(max-width: 600px)").matches,
  );
  const [plain, setPlain] = useState(false);
  useEffect(() => {
    const query = matchMedia("(max-width: 600px)");
    const update = () => setSmall(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return (
    <>
      <div className="editorMode">
        <span>{small ? "轻量编辑器" : "Monaco Editor"}</span>
        {!small && (
          <button className="textButton" onClick={() => setPlain(!plain)}>
            {plain ? "语法编辑器" : "纯文本模式"}
          </button>
        )}
      </div>
      {small || plain ? (
        <textarea
          aria-label={label}
          className="plainEditor"
          value={value}
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <MonacoEditor
          height="340px"
          language={language}
          value={value}
          theme={theme === "dark" ? "vs-dark" : "vs"}
          onChange={(v) => onChange(v ?? "")}
          loading={<p>正在加载本地编辑器…</p>}
          options={{
            ariaLabel: label,
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 16 },
            wordWrap: "on",
            tabSize: 2,
            renderLineHighlight: "none",
            contextmenu: false,
          }}
        />
      )}
    </>
  );
}
