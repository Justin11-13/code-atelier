export interface LessonRecord {
  draft?: string;
  exampleDraft?: string;
  exerciseDraft?: string;
  mode?: "example" | "exercise";
  notes?: string;
  bookmarked?: boolean;
  quiz?: Record<string, number>;
  completion?: "passed" | "self";
  updatedAt: number;
}
export interface ProjectRecord {
  steps: number[];
  complete: boolean;
  drafts: Record<string, string>;
  updatedAt: number;
}
export interface LearningData {
  version: 1;
  lessons: Record<string, LessonRecord>;
  projects: Record<string, ProjectRecord>;
  practice?: Record<string, PracticeRecord>;
}
export interface PracticeRecord {
  answer: string;
  code?: string;
  checked: number[];
  updatedAt: number;
}
export const emptyData = (): LearningData => ({
  version: 1,
  lessons: {},
  projects: {},
  practice: {},
});
function object(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}
function text(value: unknown) {
  return typeof value === "string" && value.length <= 200_000;
}
export function validateData(value: unknown): LearningData {
  if (
    !object(value) ||
    value.version !== 1 ||
    !object(value.lessons) ||
    !object(value.projects)
  )
    throw new Error("文件格式或版本不支持，需要 Code Atelier v1 学习数据。");
  if (
    Object.keys(value.lessons).length > 288 ||
    Object.keys(value.projects).length > 24
  )
    throw new Error("记录数量超出课程范围。");
  const result = emptyData();
  const trackNames =
    "(python|php|javascript|csharp|three|c|cpp|java|vb|r|sql|rust)";
  if (value.practice !== undefined) {
    if (!object(value.practice) || Object.keys(value.practice).length > 36)
      throw new Error("无效进阶训练记录。");
    for (const [id, raw] of Object.entries(value.practice)) {
      if (
        !new RegExp(`^${trackNames}-(theory|debug|intern)$`).test(id) ||
        !object(raw) ||
        !text(raw.answer) ||
        (raw.code !== undefined && !text(raw.code)) ||
        !Array.isArray(raw.checked) ||
        raw.checked.length > 4 ||
        new Set(raw.checked).size !== raw.checked.length ||
        raw.checked.some((n) => !Number.isInteger(n) || n < 0 || n > 3) ||
        !Number.isFinite(raw.updatedAt) ||
        (raw.updatedAt as number) < 0
      )
        throw new Error(`无效进阶训练字段：${id}`);
      result.practice![id] = {
        answer: raw.answer as string,
        code: raw.code as string | undefined,
        checked: raw.checked as number[],
        updatedAt: raw.updatedAt as number,
      };
    }
  }
  for (const [id, raw] of Object.entries(value.lessons)) {
    if (
      !new RegExp(`^${trackNames}-(0[1-9]|1[0-9]|2[0-4])$`).test(id) ||
      !object(raw) ||
      !Number.isFinite(raw.updatedAt) ||
      (raw.updatedAt as number) < 0
    )
      throw new Error(`无效课程记录：${id}`);
    if (
      ["draft", "exampleDraft", "exerciseDraft", "notes"].some(
        (key) => raw[key] !== undefined && !text(raw[key]),
      ) ||
      (raw.mode !== undefined &&
        !["example", "exercise"].includes(raw.mode as string)) ||
      (raw.bookmarked !== undefined && typeof raw.bookmarked !== "boolean") ||
      (raw.completion !== undefined &&
        !["passed", "self"].includes(raw.completion as string))
    )
      throw new Error(`无效课程字段：${id}`);
    if (
      raw.quiz !== undefined &&
      (!object(raw.quiz) ||
        Object.entries(raw.quiz).some(
          ([key, n]) =>
            ![1, 2, 3, 4, 5].map((q) => `${id}-q${q}`).includes(key) ||
            !Number.isInteger(n) ||
            (n as number) < 0 ||
            (n as number) > 1,
        ))
    )
      throw new Error(`无效答题记录：${id}`);
    result.lessons[id] = {
      updatedAt: raw.updatedAt as number,
      draft: raw.draft as string | undefined,
      exampleDraft: raw.exampleDraft as string | undefined,
      exerciseDraft: raw.exerciseDraft as string | undefined,
      mode: raw.mode as LessonRecord["mode"],
      notes: raw.notes as string | undefined,
      bookmarked: raw.bookmarked as boolean | undefined,
      completion: raw.completion as LessonRecord["completion"],
      quiz: raw.quiz as LessonRecord["quiz"],
    };
  }
  for (const [id, raw] of Object.entries(value.projects)) {
    if (
      !new RegExp(`^${trackNames}-(guided|independent)$`).test(id) ||
      !object(raw) ||
      !Number.isFinite(raw.updatedAt) ||
      !Array.isArray(raw.steps) ||
      raw.steps.some((n) => !Number.isInteger(n) || n < 0 || n > 20) ||
      typeof raw.complete !== "boolean" ||
      !object(raw.drafts) ||
      Object.entries(raw.drafts).some(
        ([name, code]) => !/^[\w. -]{1,80}$/.test(name) || !text(code),
      )
    )
      throw new Error(`无效项目记录：${id}`);
    result.projects[id] = {
      steps: [...new Set(raw.steps as number[])],
      complete: raw.complete,
      drafts: { ...raw.drafts } as Record<string, string>,
      updatedAt: raw.updatedAt as number,
    };
  }
  return result;
}
/** Whole local records win conflicts, so imports never overwrite local drafts or notes. */
export function mergeData(
  local: LearningData,
  incoming: LearningData,
): LearningData {
  return {
    version: 1,
    lessons: { ...incoming.lessons, ...local.lessons },
    projects: { ...incoming.projects, ...local.projects },
    practice: { ...incoming.practice, ...local.practice },
  };
}
export function normalizeOutput(value: string) {
  return value.replace(/\r\n/g, "\n").trimEnd();
}
export function matchesOutput(actual: string, expected: string) {
  return normalizeOutput(actual) === normalizeOutput(expected);
}
