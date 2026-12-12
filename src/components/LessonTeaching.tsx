import { useLanguage } from "../language";
import type { LearningTrack, Lesson } from "../content/types";
import { CodeBlock } from "./common";
import { CodeWalkthrough } from "./CodeWalkthrough";
import styles from "../styles/LessonTeaching.module.css";

export function LessonTeaching({ lesson, track }: { lesson: Lesson; track: LearningTrack }) {
  const { read, tr } = useLanguage();
  const guide = lesson.guide;
  return <div className={styles.teaching}>
    <p className={styles.readingOrder}>{tr("完整示例 → 逐段拆解 → 执行推演 → Theory → 自己动手")}</p>
    {guide && <p>{read(guide.overview)}</p>}
    <section aria-label={tr("本课完整代码示例")}>
      <h3>{tr("先看完整代码")}</h3>
      <p>{tr("先找出输入、核心操作和输出，再阅读下方解释。示例可以复制到右侧编辑器运行；变体展示同一主题的其他用法。")}</p>
      <CodeBlock code={lesson.code} language={track.editor} />
      {lesson.stdin && <p className={styles.input}>{tr("本例输入：")}<code>{lesson.stdin}</code></p>}
      {guide?.variations.map((example, index) => <div className={styles.variation} key={example.title}>
        <h4>{tr("相关用法")} {index + 1} · {read(example.title)}</h4>
        <CodeBlock code={example.code} label={read(example.title)} language={track.editor} />
        {example.stdin && <p className={styles.input}>{tr("输入：")}<code>{example.stdin}</code></p>}
        <p>{read(example.explanation)}</p>
        <CodeWalkthrough code={example.code} steps={example.walkthrough ?? []} language={track.editor} compact />
        {example.expected !== undefined && <details className={styles.expected}><summary>{tr("对照预期结果")}</summary><pre>{example.expected || tr("无标准输出")}</pre></details>}
      </div>)}
    </section>
    {guide && <section id="lesson-walkthrough" tabIndex={-1} aria-label={tr("代码逐段讲解")}>
      <h3>{tr("每段代码为什么这样写")}</h3>
      <p>{tr("以下行号对应上方第一个完整示例。代码、名称含义和状态变化放在一起看。")}</p>
      <h4>{tr("本课语法与 API 怎么用")}</h4>
      <dl className={styles.terms}>{guide.terms?.map(item => <div key={item.term}><dt>{read(item.term)}</dt><dd>{read(item.explanation)}</dd></div>)}</dl>
      <CodeWalkthrough code={lesson.code} steps={guide.walkthrough} language={track.editor} />
      <h3>{tr("跟着程序走一遍")}</h3>
      <ol className={styles.trace}>{guide.trace.map((step, index) => <li key={index}>{read(step)}</li>)}</ol>
    </section>}
    <section id="lesson-theory" tabIndex={-1} aria-label={tr("本课 Theory 与应用边界")}>
      <h3>{tr("Theory · 把代码连回原理")}</h3>
      <p>{read(lesson.explanation[0])}</p>
      {guide?.theory.map((paragraph, index) => <p key={index}>{read(paragraph)}</p>)}
    </section>
  </div>;
}
