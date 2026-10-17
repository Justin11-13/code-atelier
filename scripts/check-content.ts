import assert from "node:assert/strict";
import { allCourses } from "./courses";
import { tracks } from "../src/content/catalog";
import { comparisons } from "../src/content/comparisons";
import { practiceTracks, practiceQuestions } from "../src/content/practice";
import { validateWalkthrough } from "./validate-walkthrough";
import { exerciseWalkthrough } from "../src/content/walkthrough";
import { loadReferenceGuides, type ReferenceGuides } from "../src/content/explanations/loader";
import { graphicsWalkthrough } from "../src/content/explanations/graphics";
import { graphicsExamples } from "../src/content/graphics";
export function checkContent(courses: Awaited<ReturnType<typeof allCourses>>, references: ReferenceGuides[]) {
  assert.equal(tracks.length, 12);
  assert.equal(courses.length, 12);
  const ids = new Set<string>();
  for (const [index, course] of courses.entries()) {
    const track = tracks[index];
    const reference = references[index];
    assert.equal(course.lessons.length, 24, `${track.id}: lessons`);
    assert.equal(course.projects.length, 2, `${track.id}: projects`);
    assert.deepEqual(
      course.projects.map((p) => p.guided),
      [true, false],
    );
    assert.equal(Object.keys(comparisons[track.id]).length, 6);
    for (const [concept, example] of Object.entries(comparisons[track.id])) validateWalkthrough(example.code, reference.comparisons[track.id]?.[concept], `${track.id}: comparison ${concept}`);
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
      assert(l.guide, `${l.id}: authored code guide`);
      assert(l.guide.overview.length > 30, `${l.id}: topic usage map`);
      validateWalkthrough(l.code, l.guide.walkthrough, l.id);
      assert(l.guide.terms.length >= 2 && l.guide.terms.every(item => item.term.trim() && item.explanation.length > 25), `${l.id}: syntax/API definitions`);
      assert.equal(new Set(l.guide.terms.map(item => item.term)).size, l.guide.terms.length, `${l.id}: duplicate terms`);
      assert(l.guide.variations.length >= 1, `${l.id}: related complete example`);
      for (const example of l.guide.variations) {
        assert(example.title.trim() && example.code.trim() && example.explanation.length > 25, `${l.id}: related example content`);
        assert(example.expected !== undefined, `${l.id}: related example expected result`);
        assert(!/TODO|待补充|placeholder/i.test(example.code), `${l.id}: related example placeholder`);
        validateWalkthrough(example.code, example.walkthrough, `${l.id}: ${example.title}`);
      }
      assert(l.guide.trace.length >= 2 && l.guide.trace.every(text => text.length > 15), `${l.id}: actual execution trace`);
      assert(l.guide.theory.length >= 2 && l.guide.theory.every(text => text.length > 25), `${l.id}: theory and boundaries`);
      assert(l.mistake.length > 8);
      assert(l.terms.length > 0);
      assert(l.exercise.prompt.trim().length >= 6, `${l.id}: exercise prompt`);
      assert(l.exercise.solution.trim());
      validateWalkthrough(l.exercise.solution, exerciseWalkthrough(l), `${l.id}: exercise answer`);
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
      const guide = reference.projects[project.id];
      assert(guide?.overview.length > 30, `${project.id}: project teaching`);
      assert(guide.terms.length >= 2 && guide.terms.every(item => item.term && item.explanation.length > 25), `${project.id}: API and command terms`);
      assert(guide.trace.length >= 2 && guide.trace.every(item => item.length > 25), `${project.id}: execution trace`);
      assert(guide.theory.length >= 2 && guide.theory.every(item => item.length > 25), `${project.id}: theory and limitations`);
      validateWalkthrough(project.command, guide.commandWalkthrough, `${project.id}: run commands`);
      assert.deepEqual(Object.keys(guide.files).sort(), project.files.map(file => file.name).sort(), `${project.id}: reference files match`);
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
        validateWalkthrough(file.solution, guide.files[file.name], `${project.id}: ${file.name}`);
      }
    }
    console.log(`${track.name}: 24 lessons, 120 quizzes, 2 complete projects`);
  }
  console.log(
    "Content validated: 12 tracks, 288 lessons with complete code guides and related examples, 1440 quizzes, 24 projects, 72 comparisons.",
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
      if (question.solution) {
        const guide = references[tracks.findIndex(item => item.id === question.trackId)].practice[question.id];
        assert(guide, `${question.id}: starter and reference teaching`);
        validateWalkthrough(question.starter!, guide.starterWalkthrough, `${question.id}: starter`);
        validateWalkthrough(question.solution, guide.solutionWalkthrough, `${question.id}: solution`);
        assert(guide.trace.length >= 2 && guide.trace.every(item => item.length > 25), `${question.id}: execution trace`);
      }
    }
  }
  console.log(
    "Practice validated: 36 degree/intern questions, 48 theory points, explicit 10-point rubrics.",
  );
  for (const mode of ["three", "webgl"] as const) validateWalkthrough(graphicsExamples[mode], graphicsWalkthrough[mode], `graphics lab: ${mode}`);
  console.log("Teaching coverage validated: every lesson example, variation, exercise answer, project file/command, advanced code task, comparison snippet and graphics lab example.");
}
checkContent(await allCourses(), await Promise.all(tracks.map(track => loadReferenceGuides(track.id))));
