import { pythonPractice } from "./python";
import { javascriptPractice, phpPractice, threePractice } from "./web";
import { csharpPractice, vbPractice, javaPractice } from "./managed";
import { cPractice, cppPractice, rustPractice } from "./systems";
import { rPractice, sqlPractice } from "./data";
export const practiceTracks = [
  pythonPractice,
  phpPractice,
  javascriptPractice,
  csharpPractice,
  threePractice,
  cPractice,
  cppPractice,
  javaPractice,
  vbPractice,
  rPractice,
  sqlPractice,
  rustPractice,
];
export const practiceQuestions = practiceTracks.flatMap(
  (track) => track.questions,
);
export const practiceKinds = {
  theory: "理论解释",
  debug: "调试与测试",
  intern: "工程任务",
} as const;
export function getPractice(id: string) {
  return practiceQuestions.find((question) => question.id === id);
}
