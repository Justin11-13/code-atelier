import assert from "node:assert/strict";
import type { CodeStep } from "../src/content/types";

export function validateWalkthrough(code: string, steps: CodeStep[], label: string) {
  const lines = code.split("\n");
  const covered = new Set<number>();
  assert(steps?.length > 0, `${label}: missing authored explanation`);
  for (const step of steps) {
    assert(Number.isInteger(step.from) && Number.isInteger(step.to) && step.from >= 1 && step.from <= step.to && step.to <= lines.length, `${label}: invalid source range ${step.from}-${step.to}`);
    assert(step.explanation.trim().length > 25, `${label}: explain syntax, behavior and values`);
    for (let n = step.from; n <= step.to; n++) covered.add(n);
  }
  lines.forEach((line, index) => { if (line.trim()) assert(covered.has(index + 1), `${label}: unexplained line ${index + 1}`); });
}
