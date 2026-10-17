import { describe, expect, it } from "vitest";
import { validateWalkthrough } from "../scripts/validate-walkthrough";
import { exerciseWalkthrough } from "../src/content/walkthrough";
import python from "../src/content/tracks/python";

describe("teaching source coverage", () => {
  it("rejects an unexplained executable line, even when output and overview exist", () => {
    expect(() => validateWalkthrough('print("A")\nprint("B")', [{ from: 1, to: 1, explanation: "调用print把第一个字符串A写入标准输出，并使用默认换行结束本次输出。" }], "fixture")).toThrow("unexplained line 2");
  });
  it("rejects stale ranges after source code is shortened", () => {
    expect(() => validateWalkthrough('print("A")', [{ from: 1, to: 2, explanation: "这段讲解原本针对两行代码，删去源码后不能继续保留失效的行号范围。" }], "fixture")).toThrow("invalid source range");
  });
  it("uses the exercise-specific explanation and never substitutes a different example", () => {
    const lesson = python.lessons[0];
    expect(exerciseWalkthrough(lesson)).toBe(lesson.guide!.solutionWalkthrough);
    expect(exerciseWalkthrough({ ...lesson, guide: { ...lesson.guide!, solutionWalkthrough: undefined } })).toEqual([]);
    expect(exerciseWalkthrough(python.lessons[1])).toBe(python.lessons[1].guide!.walkthrough);
  });
});
