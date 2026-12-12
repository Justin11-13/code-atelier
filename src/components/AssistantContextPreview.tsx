import { useLanguage } from "../language";
import { useState, type ReactNode } from "react";
import { ChevronDown, RefreshCw } from "lucide-react";
import type { AssistantContext } from "../assistant/protocol";
import styles from "../styles/Assistant.module.css";
export function AssistantContextPreview({
  capture,
  includeCode,
  includeOutput,
  onCodeChange,
  onOutputChange,
  includePage,
  onPageChange,
  children,
}: {
  capture: () => AssistantContext;
  includeCode: boolean;
  includeOutput: boolean;
  onCodeChange: (value: boolean) => void;
  onOutputChange: (value: boolean) => void;
  includePage: boolean;
  onPageChange: (value: boolean) => void;
  children?: ReactNode;
}) {
  const { tr } = useLanguage();
  const [snapshot, setSnapshot] = useState<AssistantContext | null>(null);
  return (
    <details
      className={styles.context}
      onToggle={(event) => {
        if (event.currentTarget.open) setSnapshot(capture());
      }}
    >
      <summary>
        <span>{tr("随问题附带的上下文")}</span>
        <ChevronDown size={13} />
      </summary>
      <div className={styles.contextContent}>
        <label><input type="checkbox" checked={includePage} onChange={(event) => { onPageChange(event.target.checked); setSnapshot(capture()); }} />{tr("当前页面内容")}</label>
        <label>
          <input
            type="checkbox"
            checked={includeCode}
            onChange={(event) => {
              onCodeChange(event.target.checked);
              setSnapshot(capture());
            }}
          />
          {tr("当前代码与标准输入")}
        </label>
        <label>
          <input
            type="checkbox"
            checked={includeOutput}
            onChange={(event) => {
              onOutputChange(event.target.checked);
              setSnapshot(capture());
            }}
          />
          {tr("运行输出与错误")}
        </label>
        <p className={styles.contextNote}>
          {tr("发送时读取当前页面与最新草稿；页面文字不读取笔记、输入框或其他页面。可分别关闭页面、代码与输出，较长内容会截断。")}
        </p>
        {children}
        {snapshot && (
          <div className={styles.contextPreview}>
            <header>
              <strong>{tr("上下文预览")}</strong>
              <button
                onClick={() => setSnapshot(capture())}
                aria-label={tr("刷新上下文预览")}
              >
                <RefreshCw size={12} />
                {tr("刷新")}
              </button>
            </header>
            <div>
              <small>{tr("当前课程")}</small>
              <p>{snapshot.lesson}</p>
            </div>
            {includePage && snapshot.page && <div><small>{tr("当前页面文字 ·")} {snapshot.pagePath}</small><pre>{snapshot.page}</pre></div>}
            {snapshot.question && (
              <div>
                <small>{tr("正在询问的问题")}</small>
                <p>{snapshot.question}</p>
              </div>
            )}
            {includeCode && (
              <>
                <div>
                  <small>{tr("代码草稿")}</small>
                  <pre>{snapshot.code || tr("当前草稿为空")}</pre>
                </div>
                {snapshot.stdin && (
                  <div>
                    <small>{tr("标准输入")}</small>
                    <pre>{snapshot.stdin}</pre>
                  </div>
                )}
              </>
            )}
            {includeOutput && (
              <>
                <div>
                  <small>{tr("运行状态")}</small>
                  <p>{tr(snapshot.execution || "尚未记录运行状态")}</p>
                </div>
                {snapshot.output && (
                  <div>
                    <small>{tr("标准输出")}</small>
                    <pre>{snapshot.output}</pre>
                  </div>
                )}
                {snapshot.error && (
                  <div>
                    <small>{tr("错误信息")}</small>
                    <pre>{snapshot.error}</pre>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </details>
  );
}
