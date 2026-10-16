import type { Quiz, Topic } from "./types";
import { pythonChecks } from "./python-checks";
export type Check = readonly [
  prompt: string,
  right: string,
  wrong: string,
  reason: string,
];

/** Applied questions use the lesson's own task, terminology and implementation. */
export function extraQuizzes(
  id: string,
  trackId: string,
  index: number,
  topics: Topic[],
): Quiz[] {
  const t = topics[index],
    other = topics[(index + 1) % topics.length];
  const checks: readonly Check[] =
    trackId === "python"
      ? pythonChecks[index]
      : [
          [
            `要完成「${t.task}」，以下哪组术语直接对应本课的核心能力？`,
            t.term,
            other.term,
            `${t.term} 对应本课「${t.title}」：${t.concept} 另一组选项属于「${other.title}」，不能替代本课的核心操作。`,
          ],
          [
            `代码辨析：哪段实现对应本课「${t.title}」的示例？请结合语句与数据判断。`,
            t.code,
            other.code,
            `本课应跟踪 ${t.term} 的操作：${t.concept} 另一段代码演示「${other.title}」，其核心操作与本课任务不同。`,
          ],
          [
            `验收练习时，应当使用哪一项作为题目要求的结果？\n任务：${t.task}`,
            (t.answer ?? t.output) || "依据本课场景要求检查画面与交互",
            `按「${other.title}」示例的结果验收：${other.output || "检查该课画面"}`,
            `验收必须来自当前任务，而不是相邻课程。当前要求：${t.task}。应得到 ${(t.answer ?? t.output) || "本课说明的画面与交互"}；再对照 ${t.term} 检查实现原因。`,
          ],
        ];
  return checks.map(([prompt, right, wrong, reason], offset) => {
    const reverse = (index + offset) % 2 === 0;
    const good = { text: right, explanation: `正确。${reason}` };
    const bad = {
      text: wrong,
      explanation: `这个选项不符合本题要求。${reason}`,
    };
    return {
      id: `${id}-q${offset + 3}`,
      prompt,
      correct: reverse ? 1 : 0,
      choices: reverse ? [bad, good] : [good, bad],
    };
  });
}
