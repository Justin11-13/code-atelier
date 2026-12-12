import { useLanguage } from "../language";
import { memo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { parseAnswer } from "../assistant/markdown";
import styles from "../styles/AssistantAnswer.module.css";
import { SyntaxCode } from "./SyntaxCode";

function Inline({ text }: { text: string }) {
  return text
    .split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g)
    .map((part, index) =>
      /^`[^`\n]+`$/.test(part) ? (
        <code key={index}>{part.slice(1, -1)}</code>
      ) : /^\*\*[^*\n]+\*\*$/.test(part) ? (
        <strong key={index}>{part.slice(2, -2)}</strong>
      ) : (
        part
      ),
    );
}
function AnswerCode({ code, language }: { code: string; language: string }) {
  const { tr } = useLanguage();
  const [copied, setCopied] = useState(false),
    [error, setError] = useState(false);
  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeHeader}>
        <span>{language}</span>
        <button
          aria-label={tr("复制助教代码")}
          data-motion-feedback={copied ? "success" : undefined}
          onClick={() => {
            void navigator.clipboard
              .writeText(code)
              .then(() => {
                setCopied(true);
                setError(false);
              })
              .catch(() => setError(true));
          }}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? tr("已复制") : tr("复制代码")}
        </button>
      </div>
      <pre tabIndex={0} aria-label={tr("{0} 代码示例", language)}>
        <SyntaxCode code={code} language={language} />
      </pre>
      {error && <small role="status">{tr("复制失败，请选择代码后复制。")}</small>}
    </div>
  );
}
export const AssistantAnswer = memo(function AssistantAnswer({
  text,
}: {
  text: string;
}) {
  const { tr } = useLanguage();
  return (
    <div className={styles.answer}>
      {parseAnswer(text).map((block, index) => {
        if (block.kind === "code")
          return (
            <AnswerCode
              key={index}
              language={block.language}
              code={block.code}
            />
          );
        if (block.kind === "heading")
          return (
            <h3 key={index}>
              <Inline text={block.text} />
            </h3>
          );
        if (block.kind === "list") {
          const List = block.ordered ? "ol" : "ul";
          return (
            <List key={index}>
              {block.items.map((item, i) => (
                <li key={i}>
                  <Inline text={item} />
                </li>
              ))}
            </List>
          );
        }
        if (block.kind === "quote")
          return (
            <blockquote key={index}>
              <Inline text={block.text} />
            </blockquote>
          );
        if (block.kind === "table")
          return (
            <div
              className={styles.tableScroll}
              key={index}
              role="region"
              aria-label={tr("助教对照表")}
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>
                    {block.headers.map((cell, i) => (
                      <th scope="col" key={i}>
                        <Inline text={cell} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, i) => (
                    <tr key={i}>
                      {block.headers.map((_, j) => (
                        <td key={j}>
                          <Inline text={row[j] ?? ""} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        return (
          <p key={index}>
            <Inline text={block.text} />
          </p>
        );
      })}
    </div>
  );
});
