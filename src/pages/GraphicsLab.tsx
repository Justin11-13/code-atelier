import { useLanguage } from "../language";
import { lazy, Suspense, useImperativeHandle, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Download,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Terminal,
} from "lucide-react";
import { graphicsExamples } from "../content/graphics";
import { getTrack } from "../content/catalog";
import { useCourse, download, CodeBlock } from "../components/common";
import { CodeWalkthrough } from "../components/CodeWalkthrough";
import { graphicsWalkthrough } from "../content/explanations/graphics";
import { MotionGroup } from "../components/MotionSurface";
import {
  ScenePreview,
  type ScenePreviewHandle,
  type SceneState,
} from "../components/ScenePreview";
import {
  LessonAssistant,
  type AssistantHandle,
} from "../components/LessonAssistant";
import type { PlaygroundHandle } from "../components/Playground";
import styles from "../styles/GraphicsLab.module.css";
const Editor = lazy(() => import("../components/Editor"));
const readDraft = (kind: string) => {
  try {
    return localStorage.getItem(`atelier-graphics-${kind}`);
  } catch {
    return null;
  }
};
export default function GraphicsLab({ theme }: { theme: string }) {
  const { tr } = useLanguage();
  const [params, setParams] = useSearchParams();
  const mode = params.get("engine") === "webgl" ? "webgl" : "three";
  const { course, error } = useCourse("three");
  return (
    <div className={styles.lab}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>GRAPHICS LAB</span>
          <h1>{tr("实时图形实验室")}</h1>
          <p>
            {tr("在 App 内编写 Three.js 与原生 WebGL 2。开启实时预览，边改代码边看画面。")}
          </p>
        </div>
        <Link to="/tracks/three">{tr("Three.js 学习路线")} <ArrowUpRight size={15} /></Link>
      </div>
      <div className={styles.workbenchBar}>
        <MotionGroup activeKey={mode} className={styles.engine} role="group" aria-label={tr("图形引擎")}>
          <button
            aria-pressed={mode === "three"}
            onClick={() => setParams({ engine: "three" })}
          >
            Three.js <small>{tr("场景与材质")}</small>
          </button>
          <button
            aria-pressed={mode === "webgl"}
            onClick={() => setParams({ engine: "webgl" })}
          >
            WebGL 2 <small>{tr("GLSL 与管线")}</small>
          </button>
        </MotionGroup>
        <p className={styles.shortcut}><kbd>Ctrl</kbd> + <kbd>Enter</kbd><span>{tr("运行场景 · Mac 使用 ⌘")}</span></p>
      </div>
      {course ? (
        <GraphicsWorkbench
          key={mode}
          mode={mode}
          theme={theme}
          base={course.lessons[0]}
        />
      ) : (
        <p>{error ?? tr("正在准备实验室…")}</p>
      )}
    </div>
  );
}
function GraphicsWorkbench({
  mode,
  theme,
  base,
}: {
  mode: keyof typeof graphicsExamples;
  theme: string;
  base: import("../content/types").Lesson;
}) {
  const { tr } = useLanguage();
  const [code, setCode] = useState(
    () => readDraft(mode) ?? graphicsExamples[mode],
  );
  const [save, setSave] = useState("草稿保存在当前 App；下载源码可独立备份。");
  const [saveError, setSaveError] = useState(false);
  const [backup, setBackup] = useState<string | null>(null);
  const [state, setState] = useState<SceneState>({
    code,
    running: false,
    initializing: false,
    output: "",
    result: null,
  });
  const [docked, setDocked] = useState(false);
  const scene = useRef<ScenePreviewHandle>(null);
  const assistant = useRef<AssistantHandle>(null);
  const context = useRef<PlaygroundHandle>(null);
  const update = (value: string) => {
    setCode(value);
    try {
      localStorage.setItem(`atelier-graphics-${mode}`, value);
      setSaveError(false);
      setSave("草稿已保存到当前 App · 请下载源码备份");
    } catch {
      setSaveError(true);
      setSave("草稿未能保存，请下载源码备份。");
    }
  };
  useImperativeHandle(context, () => ({
    startExercise: () => scene.current?.run(),
    getContext: () => ({
      code,
      stdin: "",
      output: state.output,
      error: state.result?.stderr ?? "",
      mode,
      execution:
        state.code !== code
          ? "代码已修改；当前画面和输出来自旧版本。"
          : state.initializing
            ? "画面正在重新初始化。"
            : state.result?.status === "success"
              ? "当前代码正在实时渲染。"
              : "尚未成功渲染当前代码。",
    }),
  }));
  const lesson = {
    ...base,
    id: `graphics-${mode}`,
    title: `${mode === "three" ? "Three.js" : "WebGL 2"} 实时图形实验室`,
    code,
    explanation: [
      "在 Worker 中使用 OffscreenCanvas 实时渲染。通过 onFrame 注册动画回调，report 输出信息，pointer 为归一化指针坐标。原生 WebGL 可直接使用 canvas.getContext('webgl2')。",
    ],
    exercise: {
      ...base.exercise,
      prompt:
        "解释画面的渲染原理，检查当前代码与着色器错误、资源生命周期和窗口缩放。",
    },
  };
  return (
    <div className={`${styles.workspace} ${docked ? styles.docked : ""}`}>
      <section
        className={styles.code}
        aria-label={tr("图形代码区")}
        data-refresh-error={saveError ? tr("图形草稿尚未保存。请先下载图形源码备份，再重试刷新。") : undefined}
        onKeyDownCapture={(event) => {
          if (
            event.key === "Enter" &&
            (event.ctrlKey || event.metaKey) &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            scene.current?.run();
          }
        }}
      >
        <div className={styles.file}>
          <div><Code2 size={17} /><strong>{mode === "three" ? "scene.js" : "webgl.js"}</strong></div>
          <span>{mode === "three" ? "Three.js" : "WebGL 2 / GLSL"}</span>
        </div>
        <div className={styles.editor}>
          <Suspense fallback={<p>{tr("正在准备编辑器…")}</p>}>
            <Editor
              value={code}
              onChange={(value) => {
                setBackup(null);
                update(value);
              }}
              language="javascript"
              theme={theme}
              label={tr("图形代码编辑器")}
            />
          </Suspense>
        </div>
        <div className={styles.editorFooter}>
          <div className={styles.actions}>
            <button
              className="iconButton"
              aria-label={tr("恢复图形示例")}
              title={tr("恢复示例，可撤销")}
              onClick={() => {
                if (code !== graphicsExamples[mode]) {
                  setBackup(code);
                  update(graphicsExamples[mode]);
                }
              }}
            >
              <RotateCcw size={16} />
            </button>
            <button
              className="iconButton"
              data-download-graphics aria-label={tr("下载图形源码")}
              title={tr("下载源码")}
              onClick={() =>
                download(mode === "three" ? "scene.js" : "webgl.js", code)
              }
            >
              <Download size={16} />
            </button>
            <button
              className="button secondary small"
              disabled={!state.running}
              onClick={() => scene.current?.stop()}
            >
              <Square size={13} />
              {tr("停止")}
            </button>
            <button className="button small" onClick={() => scene.current?.run()}>
              <Play size={14} />
              {tr("运行场景")}
            </button>
          </div>
          {backup !== null && (
            <p className={styles.save}>
              {tr("已恢复示例。")}
              <button
                className="textButton"
                onClick={() => {
                  update(backup);
                  setBackup(null);
                }}
              >
                {tr("撤销恢复")}
              </button>
            </p>
          )}
          <p className={styles.save} role="status">
            {tr(save)}
          </p>
        </div>
      </section>
      <div className={styles.result}>
        <ScenePreview
          ref={scene}
          code={code}
          onState={setState}
          label={mode === "three" ? tr("Three.js 场景") : tr("WebGL 2 场景")}
        />
        <div className={styles.output}>
          <div className={styles.outputHeading}>
            <strong><Terminal size={14} />{tr("运行输出")}</strong>
            <button
              className="button secondary small"
              onClick={() =>
                assistant.current?.ask(
                  tr("请根据当前实时图形代码和报错，解释渲染原理并提示我下一步如何调试。"),
                )
              }
            >
              <Sparkles size={14} />{tr("问 AI 看画面代码")}
            </button>
          </div>
          <pre role="log" aria-label={tr("图形运行输出")}>
            {state.output || tr("运行后在这里查看 report() 输出。")}
          </pre>
        </div>
      </div>
      <section className={styles.theory}>
        <details>
          <summary>{tr("完整示例与逐段讲解 ·")} {mode === "three" ? "Three.js" : "WebGL / GLSL"}</summary>
          <p>{tr("以下行号对应初始完整示例，可与当前草稿对照。先理解初始化与每帧执行的区别，再修改参数观察画面。")}</p>
          <CodeBlock code={graphicsExamples[mode]} language="javascript" label={tr("实验室完整示例")} />
          <CodeWalkthrough code={graphicsExamples[mode]} steps={graphicsWalkthrough[mode]} language="javascript" />
        </details>
        <div className={styles.theoryHeading}>
          <div><BookOpen size={18} /><h2>{tr("理解画面背后的原理")}</h2></div>
          <span>{tr("三个关键概念，连接代码与图形。")}</span>
        </div>
        <div className={styles.theoryGrid}>
          <article>
            <span>01 / PIPELINE</span>
            <h3>
              {mode === "three"
                ? tr("场景图 → 相机 → 渲染器")
                : tr("顶点 → 光栅化 → 片元")}
            </h3>
            <p>
              {mode === "three"
                ? tr("Scene 管理对象关系，Camera 决定可见区域，Geometry 与 Material 决定形状和光照响应。修改相机投影参数后需要更新投影矩阵。")
                : tr("Vertex shader 将顶点投影到裁剪空间；光栅化产生片元，fragment shader 输出颜色。WebGL 2 使用 GLSL ES 3.00，编译和链接失败都需要查看日志。")}
            </p>
          </article>
          <article>
            <span>02 / LIFECYCLE</span>
            <h3>{tr("每次更新，都有资源生命周期")}</h3>
            <p>
              {tr("修改代码后等待 0.8 秒再创建新 Worker；首帧成功后才替换旧场景。错误保留旧场景，停止或离开时释放几何体、材质、上下文与 Worker。")}
            </p>
          </article>
          <article>
            <span>03 / COORDINATES</span>
            <h3>{tr("尺寸、坐标与逐帧更新")}</h3>
            <p>
              {tr("width / height 是初始绘图尺寸；画布变化会更新缓冲区与透视相机。pointer 是 [-1, 1] 范围的指针坐标；onFrame(time) 中的 time 以秒计，避免每帧创建几何体。")}
            </p>
          </article>
        </div>
        <p className={styles.runtimeNote}>
          {tr("工作台提供 THREE、canvas、width、height、pointer、onFrame 和 report。Worker 中没有 document，不能直接粘贴依赖 DOM 或 npm import 的完整网页；下载后按项目结构集成。")}
          <a
            href={
              mode === "three"
                ? "https://threejs.org/manual/en/creating-a-scene.html"
                : "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial"
            }
            target="_blank"
            rel="noreferrer"
          >
            {tr("阅读官方资料 ↗")}
          </a>
        </p>
      </section>
      <LessonAssistant
        ref={assistant}
        lesson={lesson}
        track={getTrack("three")!}
        playground={context}
        onDockChange={setDocked}
        contextLabel={tr("图形实验室上下文")}
      />
    </div>
  );
}
