import { useLanguage } from "../language";
import { useState } from "react";
import { getOutputDifference } from "../runners/output-difference";
import styles from "../styles/OutputComparison.module.css";
export function OutputComparison({
  actual,
  expected,
}: {
  actual: string;
  expected: string;
}) {
  const { tr } = useLanguage();
  const [spaces, setSpaces] = useState(false);
  const difference = getOutputDifference(actual, expected);
  if (!difference) return null;
  const { line, column, actualLines, expectedLines } = difference;
  const visible = (value: string) =>
    spaces
      ? value.replace(/ /g, "·").replace(/\t/g, "⇥").replace(/\r/g, "␍")
      : value;
  return (
    <details className={styles.comparison} open>
      <summary>
        {tr("首处差异 · 第")} {line + 1} {tr("行，第")} {column + 1} {tr("列")}
      </summary>
      <div className={styles.body}>
        <div className={styles.tools}>
          <span>{tr("高亮处开始不同")}</span>
          <button aria-pressed={spaces} onClick={() => setSpaces(!spaces)}>
            {tr("显示空白符")}
          </button>
        </div>
        <div className={styles.columns}>
          {[
            { label: tr("实际输出"), lines: actualLines },
            { label: tr("预期输出"), lines: expectedLines },
          ].map(({ label, lines }) => (
            <section key={label} aria-label={label}>
              <h4>{tr(label)}</h4>
              <pre tabIndex={0} aria-label={tr("{0}差异片段", tr(label))}>
                {Array.from(
                  {
                    length: Math.min(
                      3,
                      Math.max(actualLines.length, expectedLines.length) -
                        Math.max(0, line - 1),
                    ),
                  },
                  (_, i) => i + Math.max(0, line - 1),
                ).map((index) => {
                  const chars = Array.from(lines[index] ?? "");
                  return (
                    <span
                      className={styles.line}
                      data-different={index === line}
                      key={index}
                    >
                      <span aria-hidden="true">{index + 1}</span>
                      <code>
                        {lines[index] === undefined ? (
                          <em>{tr("无此行")}</em>
                        ) : index === line ? (
                          <>
                            {visible(chars.slice(0, column).join(""))}
                            <mark>
                              {visible(chars[column] ?? "") || <em>{tr("行尾")}</em>}
                            </mark>
                            {visible(chars.slice(column + 1).join(""))}
                          </>
                        ) : (
                          visible(lines[index]) || <em>{tr("空行")}</em>
                        )}
                      </code>
                    </span>
                  );
                })}
              </pre>
            </section>
          ))}
        </div>
        <p>
          {tr("忽略整个输出末尾的空白；其他空格、大小写和换行需要与预期一致。这里只显示首处差异附近的内容。")}
        </p>
      </div>
    </details>
  );
}
