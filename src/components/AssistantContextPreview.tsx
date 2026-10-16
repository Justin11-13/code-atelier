import { useState } from "react";
import { ChevronDown, RefreshCw } from "lucide-react";
import type { AssistantContext } from "../assistant/protocol";
import styles from "../styles/Assistant.module.css";
export function AssistantContextPreview({
  capture,
  includeCode,
  includeOutput,
  onCodeChange,
  onOutputChange,
}: {
  capture: () => AssistantContext;
  includeCode: boolean;
  includeOutput: boolean;
  onCodeChange: (value: boolean) => void;
  onOutputChange: (value: boolean) => void;
}) {
  const [snapshot, setSnapshot] = useState<AssistantContext | null>(null);
  return (
    <details
      className={styles.context}
      onToggle={(event) => {
        if (event.currentTarget.open) setSnapshot(capture());
      }}
    >
      <summary>
        <span>随问题附带的上下文</span>
        <ChevronDown size={13} />
      </summary>
      <div className={styles.contextContent}>
        <label>
          <input
            type="checkbox"
            checked={includeCode}
            onChange={(event) => {
              onCodeChange(event.target.checked);
              setSnapshot(capture());
            }}
          />
          当前代码与标准输入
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
          运行输出与错误
        </label>
        <p className={styles.contextNote}>
          仅附带本课内容，笔记和其他课程不会发送。发送时会读取最新草稿；较长内容会截断。
        </p>
        {snapshot && (
          <div className={styles.contextPreview}>
            <header>
              <strong>上下文预览</strong>
              <button
                onClick={() => setSnapshot(capture())}
                aria-label="刷新上下文预览"
              >
                <RefreshCw size={12} />
                刷新
              </button>
            </header>
            <div>
              <small>当前课程</small>
              <p>{snapshot.lesson}</p>
            </div>
            {snapshot.question && (
              <div>
                <small>正在询问的问题</small>
                <p>{snapshot.question}</p>
              </div>
            )}
            {includeCode && (
              <>
                <div>
                  <small>代码草稿</small>
                  <pre>{snapshot.code || "当前草稿为空"}</pre>
                </div>
                {snapshot.stdin && (
                  <div>
                    <small>标准输入</small>
                    <pre>{snapshot.stdin}</pre>
                  </div>
                )}
              </>
            )}
            {includeOutput && (
              <>
                <div>
                  <small>运行状态</small>
                  <p>{snapshot.execution || "尚未记录运行状态"}</p>
                </div>
                {snapshot.output && (
                  <div>
                    <small>标准输出</small>
                    <pre>{snapshot.output}</pre>
                  </div>
                )}
                {snapshot.error && (
                  <div>
                    <small>错误信息</small>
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
