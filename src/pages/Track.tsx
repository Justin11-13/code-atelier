import { useLanguage } from "../language";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  ExternalLink,
  Play,
  Terminal,
} from "lucide-react";
import { getTrack } from "../content/catalog";
import { CourseStatus, TrackMark, useCourse } from "../components/common";
import { useStore } from "../store/Store";
import styles from "../styles/Track.module.css";

export function TrackPage() {
  const { read, tr } = useLanguage();
  const { trackId = "" } = useParams();
  const track = getTrack(trackId);
  const { course, error } = useCourse(trackId);
  const { data } = useStore();
  if (!track) return <CourseStatus error={tr("这条学习路线不存在。")} />;
  if (!course) return <CourseStatus error={error} />;
  const passed = course.lessons.filter(
    (lesson) => data.lessons[lesson.id]?.completion === "passed",
  ).length;
  const self = course.lessons.filter(
    (lesson) => data.lessons[lesson.id]?.completion === "self",
  ).length;
  const completed = passed + self;
  const next = course.lessons.find(
    (lesson) => !data.lessons[lesson.id]?.completion,
  );
  const percent = Math.round((completed / course.lessons.length) * 100);
  return (
    <div className={styles.page}>
      <Link to="/courses" className={styles.backLink}>
        <ArrowLeft size={14} />
        {tr("全部学习路线")}
      </Link>
      {track.id === "three" && (
        <Link className="button secondary" to="/lab/graphics">
          {tr("打开实时 3D 实验室")} <ArrowRight size={16} />
        </Link>
      )}
      <section className={styles.hero} aria-label={tr("{0} 学习路线", track.name)}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>
            YOUR LEARNING PATH{" "}
            {track.rank ? ` / TIOBE #${track.rank}` : "/ 3D SPECIALIZATION"}
          </span>
          <div className={styles.title}>
            <TrackMark track={track} large />
            <h1>{track.name}</h1>
          </div>
          <p>{read(track.description)}</p>
          <div className={styles.heroActions}>
            <Link
              className="button"
              to={`/learn/${track.id}/${next?.number ?? 1}`}
            >
              {next ? (completed ? tr("继续学习") : tr("开始学习")) : tr("回顾课程")}
              <ArrowRight size={16} />
            </Link>
            <a href={track.source} target="_blank" rel="noreferrer">
              {tr("官方文档")}
              <ArrowUpRight size={14} />
            </a>
          </div>
          <div className={styles.heroMeta}>
            <span>
              <BookOpen size={13} />
              {tr("24 节课程")}
            </span>
            <span>
              <Code2 size={13} />{tr("2 个完整项目")}
            </span>
            <span>
              {track.runtime === "local" ? (
                <Terminal size={13} />
              ) : (
                <Play size={12} />
              )}
              {track.runtime === "local" ? tr("本地运行 · 自评") : tr("支持在线运行")}
            </span>
          </div>
        </div>
        <div className={styles.progressCard}>
          <div
            className={styles.ring}
            role="progressbar"
            aria-label={tr("路线完成进度")}
            aria-valuemin={0}
            aria-valuemax={24}
            aria-valuenow={completed}
            aria-valuetext={tr("{0} / 24 已完成，{1} 自动通过，{2} 自评完成", completed, passed, self)}
          >
            <svg viewBox="0 0 112 112" aria-hidden="true">
              <circle cx="56" cy="56" r="49" />
              <circle
                className={styles.ringFill}
                cx="56"
                cy="56"
                r="49"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - (completed / 24) * 100}
              />
            </svg>
            <span>
              <strong>
                {percent}
                <small>%</small>
              </strong>
              <small>{tr("学习进度")}</small>
            </span>
          </div>
          <div className={styles.progressCopy}>
            <strong>
              {completed}
              <small> {tr("/ 24 节已完成")}</small>
            </strong>
            <p>
              {completed === 24
                ? tr("基础与进阶已完成，去创造自己的作品。")
                : tr("每一小步，都在靠近更好的自己。")}
            </p>
            <div className={styles.legend}>
              <span>
                <i />
                {tr("自动通过")} {passed}
              </span>
              <span>
                <i />
                {tr("自评完成")} {self}
              </span>
            </div>
          </div>
        </div>
      </section>
      <details className={styles.setup}>
        <summary>
          <span>
            <Terminal size={15} />
            {tr("运行环境与前置知识")}
          </span>
          <ChevronDown size={15} />
        </summary>
        <div>
          <p>{read(track.setup)}</p>
          {track.prerequisites.length ? (
            <p>
              {tr("建议先学习：")}
              {track.prerequisites.map((id) => (
                <Link key={id} to={`/tracks/${id}`}>
                  {getTrack(id)?.name}{" "}
                </Link>
              ))}
              {tr("；所有课程仍可直接打开。")}
            </p>
          ) : (
            <p>{tr("从零开始，不需要其他语言基础。")}</p>
          )}
        </div>
      </details>
      <p>
        <Link
          className="button secondary"
          to={`/practice?language=${track.id}`}
        >
          {tr("Degree / Intern 进阶训练")} <ArrowRight size={16} />
        </Link>
      </p>
      <nav className={styles.phases} aria-label={tr("学习阶段")}>
        <a href="#path-foundation">
          <span>01</span>{tr("基础")}<small>{tr("12 课")}</small>
        </a>
        <ChevronRight size={14} />
        <a href="#path-advanced">
          <span>02</span>{tr("进阶")}<small>{tr("12 课")}</small>
        </a>
        <ChevronRight size={14} />
        <a href="#path-projects">
          <span>03</span>{tr("项目实战")}<small>{tr("2 项")}</small>
        </a>
      </nav>
      <div className={styles.layout}>
        <div className={styles.modules}>
          {(["基础", "进阶"] as const).map((level, index) => {
            const lessons = course.lessons.filter(
              (lesson) => lesson.level === level,
            );
            const done = lessons.filter(
              (lesson) => data.lessons[lesson.id]?.completion,
            ).length;
            return (
              <section
                key={level}
                id={index === 0 ? "path-foundation" : "path-advanced"}
                tabIndex={-1}
                aria-labelledby={`path-${index === 0 ? "foundation" : "advanced"}-title`}
                className={styles.module}
              >
                <header className={styles.moduleHeading}>
                  <span className={styles.moduleNumber}>0{index + 1}</span>
                  <div>
                    <h2 id={`path-${index === 0 ? "foundation" : "advanced"}-title`}>
                      {level === "基础"
                        ? tr("建立扎实的基础")
                        : tr("连接概念，走向进阶")}
                    </h2>
                    <p>{tr(level)} {tr("· 12 节课程")}</p>
                  </div>
                  <small>{done} / 12</small>
                </header>
                <div className={styles.lessons}>
                  {lessons.map((lesson) => {
                    const completion = data.lessons[lesson.id]?.completion;
                    const recommended = next?.id === lesson.id;
                    return (
                      <Link
                        key={lesson.id}
                        to={`/learn/${trackId}/${lesson.number}`}
                        className={recommended ? styles.nextLesson : ""}
                      >
                        <span
                          className={styles.lessonNumber}
                          data-completion={completion}
                        >
                          {completion ? (
                            <Check size={14} />
                          ) : (
                            String(lesson.number).padStart(2, "0")
                          )}
                        </span>
                        <span className={styles.lessonTitle}>
                          <strong>{read(lesson.title)}</strong>
                          <small>{lesson.terms.map(read).join(" / ")}</small>
                        </span>
                        <span
                          className={styles.lessonState}
                          data-completion={completion}
                        >
                          {completion === "passed"
                            ? tr("自动通过")
                            : completion === "self"
                              ? tr("自评完成")
                              : recommended
                                ? tr("下一课")
                                : ""}
                        </span>
                        {recommended ? (
                          <span className={styles.nextPlay}>
                            <Play size={12} fill="currentColor" />
                          </span>
                        ) : (
                          <ChevronRight className={styles.rowArrow} size={15} />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
        <section
          id="path-projects"
          className={styles.projects}
          tabIndex={-1}
          aria-labelledby="path-projects-title"
        >
          <div className={styles.projectHeading}>
            <span className={styles.eyebrow}>BUILD SOMETHING REAL</span>
            <h2 id="path-projects-title">{tr("让知识，变成作品。")}</h2>
            <p>{tr("先跟随引导，再独立完成。把学到的每个概念，连接起来。")}</p>
          </div>
          <div className={styles.projectList}>
            {course.projects.map((project, index) => {
              const record = data.projects[project.id];
              const done = record?.steps.length ?? 0;
              return (
                <Link
                  key={project.id}
                  className={styles.projectCard}
                  to={`/projects/${trackId}/${project.id}`}
                >
                  <div className={styles.projectTop}>
                    <span>
                      <Code2 size={17} />
                    </span>
                    <small>PROJECT 0{index + 1}</small>
                    <ArrowUpRight size={16} />
                  </div>
                  <span className={styles.projectType}>
                    {project.guided ? tr("跟着做 · 引导项目") : tr("自己来 · 独立项目")}
                  </span>
                  <h3>{read(project.title)}</h3>
                  <p>{read(project.description)}</p>
                  <div className={styles.projectProgress}>
                    <span
                      style={{
                        width: `${record?.complete ? 100 : (done / project.steps.length) * 100}%`,
                      }}
                    />
                  </div>
                  <div className={styles.projectFoot}>
                    <span>
                      {record?.complete ? (
                        <>
                          <CheckCircle2 size={13} />
                          {tr("已自评完成")}
                        </>
                      ) : done ? (
                        tr("{0} / {1} 步已完成", done, project.steps.length)
                      ) : (
                        tr("{0} 个步骤 · 完整参考实现", project.steps.length)
                      )}
                    </span>
                    <span className={styles.projectOpen}>
                      {tr("查看项目")} <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className={styles.studyNote}>
            <BookOpen size={16} />
            <p>
              {tr("不用等到全部学完。随时打开一课，继续你的探索。")}
            </p>
            <Link to={`/learn/${track.id}/${next?.number ?? 1}`}>
              {tr("去动手试试")}
              <ExternalLink size={12} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
