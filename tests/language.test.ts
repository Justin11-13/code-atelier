import { expect, it } from "vitest";
import { tracks } from "../src/content/catalog";
import { loadCourse } from "../src/content/loader";
import { practiceTracks } from "../src/content/practice";
import { comparisons } from "../src/content/comparisons";
import { loadReferenceGuides } from "../src/content/explanations/loader";
import { lessonMessages } from "../src/locales/lessonMessages";
import translations from "../src/locales/lessons.json";

it("covers every authored and generated teaching paragraph without translating program data", async () => {
  const missing = new Set<string>();
  const dictionary: Record<string, string> = translations;
  const english = (text: string) => {
    if (/[一-鿿]/.test(text) && !dictionary[text]?.trim()) missing.add(text);
    return dictionary[text] ?? text;
  };
  function check(value: unknown) {
    if (typeof value === "string") english(value);
    else if (value && typeof value === "object") {
      for (const [key, item] of Object.entries(value)) {
        if (!["code", "starter", "solution", "expected", "stdin", "command"].includes(key)) check(item);
      }
    }
  }
  check([tracks, comparisons, practiceTracks]);
  for (const track of tracks) {
    const { lessons, projects } = await loadCourse(track.id);
    check(projects);
    check(await loadReferenceGuides(track.id));
    for (const lesson of lessons) {
      const messages = lessonMessages(lesson, lessons[lesson.number % lessons.length], english);
      const read = (text: string) => messages.get(text) ?? english(text);
      check([lesson.title, lesson.guide, lesson.terms, lesson.mistake, lesson.exercise.prompt]);
      [...lesson.explanation, ...lesson.objectives, ...lesson.exercise.hints, lesson.exercise.explanation].forEach(read);
      for (const quiz of lesson.quizzes) {
        expect(read(quiz.prompt)).not.toMatch(/[一-鿿]/);
        quiz.choices.forEach(choice => {
          if (!lessons.some(item => [item.code, item.expected, item.exercise.expected].includes(choice.text))) read(choice.text);
          read(choice.explanation);
        });
      }
    }
  }
  expect([...missing]).toEqual([]);
});
