import type { CodeStep, Lesson } from "./types";

/** Never display line ranges authored for a different reference implementation. */
export function exerciseWalkthrough(lesson: Lesson): CodeStep[] {
  if (!lesson.guide) return [];
  if (lesson.guide.solutionWalkthrough) return lesson.guide.solutionWalkthrough;
  if (lesson.exercise.solution === lesson.code) return lesson.guide.walkthrough;
  return lesson.guide.variations.find(example => example.code === lesson.exercise.solution)?.walkthrough ?? [];
}
