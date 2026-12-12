import type { Lesson } from "../content/types";

// Match the generated hints and quizzes in builder.ts and quizzes.ts. Never
// translate executable examples, literal output or a learner's own answers.
export function lessonMessages(l: Lesson, next: Lesson, english: (text: string) => string) {
  const messages = new Map<string, string>();
  const put = (key: string, value: string) => messages.set(key, value);
  const title = english(l.title), term = l.terms.join(" / ");
  const task = english(l.exercise.prompt), concept = english(l.explanation[0]);
  const output = l.expected || "no output";
  const goal = l.exercise.expected || "the specified scene and interactions";
  const trace = l.guide?.trace.map(english).join(" ") || concept;
  const solution = l.exercise.solution === l.code ? trace :
    l.guide?.solutionWalkthrough?.map(step => english(step.explanation)).join(" ") || concept;
  put(l.objectives[0], `Understand how to use ${term} and where it applies.`);
  put(l.explanation[1], `Identify the inputs and initial values. Trace how ${term} changes the data, compare the result with your prediction and try the exercise. ${l.runtime === "local" ? "Run locally and verify the result before marking it complete." : "Change the inputs and run again to test the rule."}`);
  put(l.exercise.hints[0], `Identify the inputs and outputs. Expected result: ${goal}`);
  put(l.exercise.hints[1], `Focus on ${term}: ${concept}`);
  put(l.exercise.hints[2], "Separate initialization, processing and output. Check each step against the reference solution.");
  if (l.guide) put(l.exercise.explanation, english(l.guide.overview) + " " + solution);

  const [first, second, ...applied] = l.quizzes;
  put(first.prompt, "What does this program print? Do not include return values that are not printed.");
  put("空输出", "No output");
  put("程序一定抛出异常", "The program must throw an exception.");
  first.choices.forEach((choice, i) => put(choice.explanation, i === first.correct ? trace :
    `The program does not automatically print return values. Expected output: ${output}. ${concept}`));
  put(second.prompt, `Which statement about “${title}” is correct?`);
  second.choices.forEach((choice, i) => put(choice.explanation, i === second.correct ?
    `Correct. ${concept} The example illustrates this with ${term}.` :
    `Incorrect. ${concept} Do not assume that “${english(l.mistake)}”`));

  const other = english(next.title);
  const prompts = [
    `Which terms describe the core skills required for this task? ${task}`,
    `Which code sample implements “${title}”? Check the statements and data.`,
    `Which result meets the requirements of this task?\n${task}`,
  ];
  const reasons = [
    `${term} is central to “${title}”. ${concept} The other option belongs to “${other}”.`,
    `Trace ${term}: ${concept} The other sample demonstrates “${other}”, a different operation.`,
    `Use this exercise’s requirements: ${task} Expected result: ${goal}. Check how ${term} produces it.`,
  ];
  applied.forEach((quiz, index) => {
    const python = l.trackId === "python";
    if (!python) put(quiz.prompt, prompts[index]);
    quiz.choices.forEach((choice, i) => {
      const correct = i === quiz.correct;
      const reason = python ? english(choice.explanation.replace(/^(正确。|这个选项不符合本题要求。)/, "")) : reasons[index];
      put(choice.explanation, (correct ? "Correct. " : "This option does not meet the requirements. ") + reason);
      if (!python && index === 2) {
        if (!correct) put(choice.text, `Use the result of “${other}”: ${next.expected || "check its scene"}`);
        else if (!l.exercise.expected) put(choice.text, "Check the scene and interactions against the lesson requirements.");
      }
    });
  });
  return messages;
}
