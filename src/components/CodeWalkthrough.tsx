import { useLanguage } from "../language";
import type { CodeStep } from "../content/types";
import { SyntaxCode } from "./SyntaxCode";
import styles from "../styles/LessonTeaching.module.css";

export function CodeWalkthrough({ code, steps, language, compact = false }: {
  code: string;
  steps: CodeStep[];
  language: string;
  compact?: boolean;
}) {
  const { read, tr } = useLanguage();
  const lines = code.split("\n");
  return <ol className={`${styles.steps} ${compact ? styles.compactSteps : ""}`}>
    {steps.map((step, index) => <li key={index}>
      <span className={styles.lineRange}>{tr("第 {0} 行", step.to !== step.from ? `${step.from}–${step.to}` : step.from)}</span>
      <pre tabIndex={0} aria-label={tr("第 {0} 到 {1} 行代码", step.from, step.to)}><SyntaxCode code={lines.slice(step.from - 1, step.to).join("\n")} language={language} /></pre>
      <p>{read(step.explanation)}</p>
    </li>)}
  </ol>;
}
