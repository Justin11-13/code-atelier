import { useLanguage } from "../language";
import { useEffect, useState } from "react";
import { getCachedReferenceGuides, loadReferenceGuides, subscribeReferenceUpdates, type ReferenceGuides } from "../content/explanations/loader";
import type { ProjectGuide } from "../content/explanations/types";
import styles from "../styles/LessonTeaching.module.css";
import { CodeWalkthrough } from "./CodeWalkthrough";

export function useReferenceGuides(trackId: string) {
  const [state, setState] = useState<{ trackId: string; guides?: ReferenceGuides; error?: string }>(() => ({ trackId, guides: getCachedReferenceGuides(trackId) }));
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeReferenceUpdates(() => {
      if (active) setState({ trackId, guides: getCachedReferenceGuides(trackId) });
    });
    loadReferenceGuides(trackId).then(guides => { if (active) setState({ trackId, guides }); }).catch(() => { if (active) setState({ trackId, error: "解析暂时无法读取，请重试。" }); });
    return () => { active = false; unsubscribe(); };
  }, [trackId, attempt]);
  const current = state.trackId === trackId ? state : { trackId, guides: getCachedReferenceGuides(trackId) };
  return { ...current, retry: () => retry(value => value + 1) };
}

export function ReferenceStatus({ error, retry }: { error?: string; retry: () => void }) {
  const { tr } = useLanguage();
  return error ? <p role="alert">{tr(error)} <button className="button secondary small" onClick={retry}>{tr("重新读取解析")}</button></p> : <p role="status">{tr("正在读取代码解析…")}</p>;
}

export function ProjectConcepts({ guide }: { guide: ProjectGuide }) {
  const { read, tr } = useLanguage();
  return <div className={styles.teaching}>
    <h3>{tr("先理解项目的数据流")}</h3>
    <p>{read(guide.overview)}</p>
    <dl className={styles.terms}>{guide.terms.map(item => <div key={item.term}><dt>{read(item.term)}</dt><dd>{read(item.explanation)}</dd></div>)}</dl>
    <h3>{tr("执行推演")}</h3>
    <ol className={styles.trace}>{guide.trace.map((item, i) => <li key={i}>{read(item)}</li>)}</ol>
    <h3>{tr("项目 Theory 与边界")}</h3>
    {guide.theory.map((item, i) => <p key={i}>{read(item)}</p>)}
  </div>;
}

export function ComparisonTeaching({ trackId, concept, code, language }: { trackId: string; concept: string; code: string; language: string }) {
  const { tr } = useLanguage();
  const { guides, error, retry } = useReferenceGuides(trackId);
  const steps = guides?.comparisons[trackId]?.[concept];
  return steps ? <div aria-label={tr("{0}对照代码解析", tr(concept))}><CodeWalkthrough code={code} steps={steps} language={language} compact /></div> : <ReferenceStatus error={error} retry={retry} />;
}
