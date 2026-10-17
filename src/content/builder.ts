import { getTrack } from "./catalog";
import type { Course, Project, Topic, TopicGuide } from "./types";
import { extraQuizzes } from "./quizzes";
export function makeCourse(
  trackId: string,
  topics: Topic[],
  projects: Project[],
  guides?: TopicGuide[],
): Course {
  const track = getTrack(trackId)!;
  return {
    projects,
    lessons: topics.map((t, index) => {
      const number = index + 1;
      const id = `${trackId}-${String(number).padStart(2, "0")}`;
      const expected = t.answer ?? t.output;
      const solution = t.solution ?? t.code;
      const guide = guides?.[index];
      const execution = guide?.trace.join(" ") ?? t.concept;
      const good = {
        text: t.concept,
        explanation: `正确。${t.concept} 示例通过 ${t.term} 展示这个规则。`,
      };
      const bad = {
        text: t.misconception,
        explanation: `这个判断不成立。${t.concept} 因而不能把“${t.misconception}”作为实现依据。`,
      };
      const reverse = index % 2 === 0;
      const alternative = t.output.trim()
        ? `${t.output.trim()}\nundefined`
        : "程序一定抛出异常";
      return {
        id,
        trackId,
        number,
        title: t.title,
        level: number <= 12 ? ("基础" as const) : ("进阶" as const),
        terms: t.term.split(" / "),
        objectives: [`理解 ${t.term} 的作用与边界`, t.task],
        explanation: [
          t.concept,
          `阅读代码时，先找输入与初始值，再跟踪 ${t.term} 如何改变数据。把下面的实际结果与自己的推演比较，最后完成练习；${track.runtime === "local" ? "请在本地工具链中运行，检查结果后再标记完成。" : "可修改代码并运行，观察规则在不同输入下是否仍然成立。"}`,
        ],
        mistake: t.misconception,
        code: t.code,
        expected: t.output,
        stdin: t.stdin ?? "",
        runtime: t.runtime ?? track.runtime,
        exercise: {
          prompt: t.task,
          starter: t.starter ?? "",
          solution,
          expected,
          stdin: t.stdin ?? "",
          hints: [
            `先明确输入和输出。验收结果为：${expected || "按任务描述检查生成的结果"}。`,
            `本题的关键是 ${t.term}：${t.concept}`,
            "把问题拆为初始化、核心操作与输出，再对照参考实现逐行检查边界。",
          ],
          explanation: guide ? solution === t.code ? `${guide.overview} ${execution}` : `${guide.overview} ${guide.solutionWalkthrough?.map(step => step.explanation).join(" ") ?? t.concept}` : t.concept,
        },
        quizzes: [
          {
            id: `${id}-q1`,
            prompt:
              "示例执行结束后，标准输出与哪一项一致？（不额外打印表达式返回值）",
            correct: reverse ? 1 : 0,
            choices: reverse
              ? [
                  {
                    text: alternative,
                    explanation: `示例没有打印额外的 undefined。输出应为 ${t.output || "空输出"}；${t.concept}`,
                  },
                  {
                    text: t.output || "空输出",
                    explanation: execution,
                  },
                ]
              : [
                  {
                    text: t.output || "空输出",
                    explanation: execution,
                  },
                  {
                    text: alternative,
                    explanation: `执行语句不会自动打印其返回值，示例输出为 ${t.output || "空输出"}。`,
                  },
                ],
          },
          {
            id: `${id}-q2`,
            prompt: `关于「${t.title}」，哪一项能正确指导实现？`,
            correct: reverse ? 0 : 1,
            choices: reverse ? [good, bad] : [bad, good],
          },
          ...extraQuizzes(id, trackId, index, topics),
        ],
        source: track.source,
        guide: guides?.[index],
      };
    }),
  };
}
export function project(
  trackId: string,
  id: string,
  title: string,
  guided: boolean,
  description: string,
  steps: string[],
  acceptance: string[],
  files: Project["files"],
  command: string,
): Project {
  return {
    trackId,
    id: `${trackId}-${id}`,
    title,
    guided,
    description,
    steps,
    acceptance,
    files,
    command,
  };
}
export function topic(
  title: string,
  term: string,
  concept: string,
  misconception: string,
  code: string,
  output: string,
  task: string,
  extra: Partial<Topic> = {},
): Topic {
  return { title, term, concept, misconception, code, output, task, ...extra };
}
