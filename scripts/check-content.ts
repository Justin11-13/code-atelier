import assert from "node:assert/strict";
import { allCourses } from "./courses";
import { tracks } from "../src/content/catalog";
import { comparisons } from "../src/content/comparisons";
import { practiceTracks, practiceQuestions } from "../src/content/practice";
export function checkContent(courses: Awaited<ReturnType<typeof allCourses>>) {
  assert.equal(tracks.length, 12);
  assert.equal(courses.length, 12);
  const ids = new Set<string>();
  for (const [index, course] of courses.entries()) {
    const track = tracks[index];
    assert.equal(course.lessons.length, 24, `${track.id}: lessons`);
    assert.equal(course.projects.length, 2, `${track.id}: projects`);
    assert.deepEqual(
      course.projects.map((p) => p.guided),
      [true, false],
    );
    assert.equal(Object.keys(comparisons[track.id]).length, 6);
    for (const [i, l] of course.lessons.entries()) {
      assert.equal(l.trackId, track.id);
      assert.equal(l.number, i + 1);
      assert(!ids.has(l.id), l.id);
      ids.add(l.id);
      assert.equal(l.level, i < 12 ? "基础" : "进阶");
      assert(l.code.trim());
      assert(l.title.trim());
      assert.equal(new URL(l.source).protocol, "https:");
      assert(l.objectives.length >= 2);
      assert(l.explanation[0].length > 20);
      assert(l.mistake.length > 8);
      assert(l.terms.length > 0);
      assert(l.exercise.prompt.trim().length >= 6, `${l.id}: exercise prompt`);
      assert(l.exercise.solution.trim());
      assert(l.exercise.hints.length >= 3);
      assert(l.exercise.explanation.length > 20);
      assert.equal(l.quizzes.length, 5);
      assert.equal(new Set(l.quizzes.map((q) => q.prompt)).size, 5);
      assert.deepEqual(
        l.quizzes.map((q) => q.id),
        [1, 2, 3, 4, 5].map((q) => `${l.id}-q${q}`),
      );
      for (const q of l.quizzes) {
        assert(!ids.has(q.id));
        ids.add(q.id);
        assert(q.correct >= 0 && q.correct < q.choices.length);
        assert(new Set(q.choices.map((c) => c.text)).size === q.choices.length);
        assert(q.choices.every((c) => c.text && c.explanation.length > 10));
      }
      assert(!/TODO|待补充|placeholder/i.test(l.code + l.exercise.solution));
    }
    for (const project of course.projects) {
      assert.equal(project.trackId, track.id);
      assert(!ids.has(project.id));
      ids.add(project.id);
      assert(project.steps.length >= 3);
      assert(project.acceptance.length >= 3);
      assert(project.command.trim());
      assert(project.description.length > 10);
      assert(project.files.length > 0);
      assert.equal(
        new Set(project.files.map((f) => f.name)).size,
        project.files.length,
      );
      for (const file of project.files) {
        assert(/^[\w. -]+$/.test(file.name));
        assert(file.starter.trim());
        assert(file.solution.trim());
        assert(!/TODO|placeholder|待补充/i.test(file.solution));
      }
    }
    console.log(`${track.name}: 24 lessons, 120 quizzes, 2 complete projects`);
  }
  console.log(
    "Content validated: 12 tracks, 288 lessons, 1440 quizzes, 24 projects, 72 comparisons.",
  );
  assert.equal(practiceTracks.length, 12);
  assert.equal(practiceQuestions.length, 36);
  for (const track of practiceTracks) {
    assert(tracks.some((item) => item.id === track.trackId));
    assert.equal(track.theory.length, 4);
    assert(
      track.theory.every(
        (item) => item.term.length > 5 && item.explanation.length > 35,
      ),
    );
    assert.deepEqual(
      track.questions.map((item) => item.kind),
      ["theory", "debug", "intern"],
    );
    for (const question of track.questions) {
      assert(!ids.has(question.id), question.id);
      ids.add(question.id);
      assert.equal(question.trackId, track.trackId);
      assert(question.prompt.length > 60 && question.title.length > 5);
      assert(
        question.prerequisites.length >= 3 &&
          question.prerequisites.every((number) => number >= 1 && number <= 24),
      );
      assert(
        question.answer.length >= 3 &&
          question.answer.every((text) => text.length > 25),
      );
      assert(
        question.checks.length >= 3 &&
          question.checks.every((text) => text.length > 9),
      );
      assert.equal(question.rubric.length, 4);
      assert.equal(
        question.rubric.reduce((sum, item) => sum + item.points, 0),
        10,
      );
      assert.equal(new URL(question.source).protocol, "https:");
      if (question.kind !== "theory")
        assert(question.starter && question.solution && question.expected);
    }
  }
  console.log(
    "Practice validated: 36 degree/intern questions, 48 theory points, explicit 10-point rubrics.",
  );
}
checkContent(await allCourses());
