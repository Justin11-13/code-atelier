import type { CodeStep } from "../content/types";
import { SyntaxCode } from "./SyntaxCode";
import styles from "../styles/LessonTeaching.module.css";

export function CodeWalkthrough({ code, steps, language, compact = false }: {
  code: string;
  steps: CodeStep[];
  language: string;
  compact?: boolean;
}) {
  const lines = code.split("\n");
  return <ol className={`${styles.steps} ${compact ? styles.compactSteps : ""}`}>
    {steps.map((step, index) => <li key={index}>
      <span className={styles.lineRange}>第 {step.from}{step.to !== step.from ? `–${step.to}` : ""} 行</span>
      <pre tabIndex={0} aria-label={`第 ${step.from} 到 ${step.to} 行代码`}><SyntaxCode code={lines.slice(step.from - 1, step.to).join("\n")} language={language} /></pre>
      <p>{step.explanation}</p>
    </li>)}
  </ol>;
}
