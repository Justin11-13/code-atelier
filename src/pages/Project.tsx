import { useLanguage } from "../language";
import { lazy, Suspense, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Download, FileCode2 } from "lucide-react";
import { getTrack } from "../content/catalog";
import {
  CodeBlock,
  CourseStatus,
  download,
  useCourse,
} from "../components/common";
import { useStore } from "../store/Store";
import type { LearningTrack, Project } from "../content/types";
import styles from "../styles/App.module.css";
import layout from "../styles/Project.module.css";
import { CodeWalkthrough } from "../components/CodeWalkthrough";
import { ProjectConcepts, ReferenceStatus, useReferenceGuides } from "../components/ReferenceTeaching";
import { MotionContent, MotionGroup } from "../components/MotionSurface";
const Editor = lazy(() => import("../components/Editor"));
export function ProjectPage({ theme }: { theme: string }) {
  const { tr } = useLanguage();
  const { trackId = "", projectId = "" } = useParams();
  const track = getTrack(trackId);
  const { course, error } = useCourse(trackId);
  if (!track) return <CourseStatus error={tr("学习路线不存在。")} />;
  if (!course) return <CourseStatus error={error} />;
  const project = course.projects.find((p) => p.id === projectId);
  if (!project) return <CourseStatus error={tr("项目不存在。")} />;
  return (
    <ProjectWorkbench
      key={project.id}
      project={project}
      track={track}
      theme={theme}
    />
  );
}
function ProjectWorkbench({
  project,
  track,
  theme,
}: {
  project: Project;
  track: LearningTrack;
  theme: string;
}) {
  const { read, tr } = useLanguage();
  const store = useStore();
  const record = store.data.projects[project.id];
  const [fileIndex, setFileIndex] = useState(0);
  const [reference, setReference] = useState(false);
  const [notice, setNotice] = useState("");
  const { guides, error: guideError, retry } = useReferenceGuides(track.id);
  const guide = guides?.projects[project.id];
  const file = project.files[fileIndex];
  const code = reference
    ? file.solution
    : (record?.drafts[file.name] ?? file.starter);
  const language = file.name.endsWith(".html")
    ? "html"
    : file.name.endsWith(".json")
      ? "json"
      : file.name.endsWith(".csv") || file.name.endsWith(".tsv")
        ? "plaintext"
        : track.editor;
  return (
    <>
      <Link className={styles.backLink} to={`/tracks/${track.id}`}>
        <ArrowLeft size={15} />
        {tr("返回")} {track.name}
      </Link>
      <div className={styles.pageHeading}>
        <div className={styles.eyebrow}>
          BUILD / {project.guided ? "GUIDED PROJECT" : "INDEPENDENT PROJECT"}
        </div>
        <h1>{read(project.title)}</h1>
        <p>{read(project.description)}</p>
      </div>
      <div className={layout.layout}>
        <section className={layout.column} aria-label={tr("项目任务与验收")}>
          <div className={`${styles.panel} ${layout.panel}`}>
            <h2>{tr("任务拆解")}</h2>
            <p>
              {tr("在独立目录中运行项目。起始代码可运行；逐步加入功能，参考实现包含全部文件。")}
            </p>
            {project.steps.map((step, index) => (
              <label className={styles.step} key={step}>
                <input
                  type="checkbox"
                  checked={record?.steps.includes(index) ?? false}
                  onChange={(e) =>
                    store.project(project.id, {
                      steps: e.target.checked
                        ? [...(record?.steps ?? []), index]
                        : (record?.steps ?? []).filter((n) => n !== index),
                    })
                  }
                />
                <span>
                  <small>STEP {String(index + 1).padStart(2, "0")}</small>
                  {read(step)}
                </span>
              </label>
            ))}
            {guide ? <ProjectConcepts guide={guide} /> : <ReferenceStatus error={guideError} retry={retry} />}
          </div>
          <div className={`${styles.panel} ${layout.panel}`}>
            <h2>{tr("验收要求")}</h2>
            <ul className={styles.acceptance}>
              {project.acceptance.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={16} />
                  {read(item)}
                </li>
              ))}
            </ul>
            <div className={layout.completion}>
              <button
                className="button"
                onClick={() => {
                  store.project(project.id, { complete: true });
                  setNotice("已记录为项目自评完成。");
                }}
              >
                <CheckCircle2 size={16} />
                {record?.complete ? tr("项目已自评完成") : tr("已运行并核对全部要求")}
              </button>
              {notice && <p role="status">{tr(notice)}</p>}
            </div>
          </div>
        </section>
        <section className={`${layout.column} ${layout.codeColumn}`} aria-label={tr("项目文件与运行")}>
          <div className={`${styles.panel} ${layout.panel}`}>
            <div className={styles.sectionTitle}>
              <h2>{tr("项目文件")}</h2>
              <button
                className="button secondary small"
                onClick={() => download(file.name, code)}
              >
                <Download size={15} />
                {tr("下载当前文件")}
              </button>
            </div>
            <MotionGroup activeKey={fileIndex} className={styles.fileTabs} role="group" aria-label={tr("项目文件")}>
              {project.files.map((f, index) => (
                <button
                  className={index === fileIndex ? styles.selectedFile : ""}
                  key={f.name}
                  aria-pressed={index === fileIndex}
                  onClick={() => setFileIndex(index)}
                >
                  <FileCode2 size={14} />
                  {f.name}
                </button>
              ))}
            </MotionGroup>
            <MotionGroup activeKey={reference} className={styles.referenceSwitch} role="group" aria-label={tr("项目代码模式")}>
              <button
                className={!reference ? styles.activeFilter : ""}
                aria-pressed={!reference}
                onClick={() => setReference(false)}
              >
                {tr("我的实现")}
              </button>
              <button
                className={reference ? styles.activeFilter : ""}
                aria-pressed={reference}
                onClick={() => setReference(true)}
              >
                {tr("完整参考实现")}
              </button>
            </MotionGroup>
            <MotionContent activeKey={`${fileIndex}:${reference}`} className={layout.source}>
              {reference ? (
                <div className={layout.reference}>
                  <CodeBlock code={code} label={file.name} language={language} />
                  {guide && <section aria-label={tr("{0} 参考代码解析", file.name)}><h3>{tr("这份文件如何工作")}</h3><CodeWalkthrough code={file.solution} steps={guide.files[file.name]} language={language} /></section>}
                </div>
              ) : (
                <Suspense
                  fallback={
                    <textarea
                      className="plainEditor"
                      aria-label={tr("项目代码")}
                      value={code}
                      onChange={(e) =>
                        store.project(project.id, {
                          drafts: {
                            ...record?.drafts,
                            [file.name]: e.target.value,
                          },
                        })
                      }
                    />
                  }
                >
                  <Editor
                    value={code}
                    onChange={(value) =>
                      store.project(project.id, {
                        drafts: { ...record?.drafts, [file.name]: value },
                      })
                    }
                    language={language}
                    theme={theme}
                    label={tr("项目代码")}
                  />
                </Suspense>
              )}
            </MotionContent>
            <p className={`${styles.muted} ${layout.draftHint}`}>
              {tr("请分别下载全部文件，保持文件名；「我的实现」会自动保存，参考实现不会覆盖草稿。")}
            </p>
          </div>
          <div className={`${styles.panel} ${layout.panel}`}>
            <h2>{tr("在本地运行")}</h2>
            <CodeBlock
              code={project.command}
              label={tr("运行步骤")}
              language="shell"
            />
            {guide && <CodeWalkthrough code={project.command} steps={guide.commandWalkthrough} language="shell" compact />}
            <p>{read(track.setup)}</p>
          </div>
        </section>
      </div>
    </>
  );
}
