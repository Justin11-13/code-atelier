import { expect, it } from "vitest";
import { allCourses } from "../scripts/courses";
import { pythonChecks } from "../src/content/python-checks";
it("every lesson has five distinct answerable quizzes with stable backup IDs", async () => {
  const courses = await allCourses();
  let count = 0;
  for (const course of courses)
    for (const lesson of course.lessons) {
      expect(lesson.quizzes).toHaveLength(5);
      expect(new Set(lesson.quizzes.map((q) => q.prompt)).size).toBe(5);
      lesson.quizzes.forEach((quiz, index) => {
        expect(quiz.id).toBe(`${lesson.id}-q${index + 1}`);
        expect(quiz.choices).toHaveLength(2);
        expect(quiz.choices[quiz.correct].explanation.length).toBeGreaterThan(
          10,
        );
        expect(quiz.choices[0].text).not.toBe(quiz.choices[1].text);
        count++;
      });
    }
  expect(count).toBe(1440);
  expect(pythonChecks).toHaveLength(24);
  expect(pythonChecks.every((checks) => checks.length === 3)).toBe(true);
});
