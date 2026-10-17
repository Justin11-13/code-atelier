export type Runtime = "python" | "javascript" | "dom" | "three" | "local";
export interface LearningTrack {
  id: string;
  name: string;
  short: string;
  color: string;
  description: string;
  rank?: number;
  priority: boolean;
  editor: string;
  extension: string;
  runtime: Runtime;
  setup: string;
  source: string;
  prerequisites: string[];
}
export interface Choice {
  text: string;
  explanation: string;
}
export interface Quiz {
  id: string;
  prompt: string;
  choices: Choice[];
  correct: number;
}
export interface Exercise {
  prompt: string;
  starter: string;
  solution: string;
  expected: string;
  stdin: string;
  hints: string[];
  explanation: string;
}
/** Inclusive, 1-based source ranges; explanations are authored for this exact code. */
export interface CodeStep {
  from: number;
  to: number;
  explanation: string;
}
/** Authored against the complete example, its variations, and the exercise answer. */
export interface TopicGuide {
  overview: string;
  terms: { term: string; explanation: string }[];
  walkthrough: CodeStep[];
  variations: { title: string; code: string; explanation: string; expected?: string; stdin?: string; walkthrough: CodeStep[] }[];
  solutionWalkthrough?: CodeStep[];
  trace: string[];
  theory: string[];
}
export interface Lesson {
  id: string;
  trackId: string;
  number: number;
  title: string;
  level: "基础" | "进阶";
  terms: string[];
  objectives: string[];
  explanation: string[];
  mistake: string;
  code: string;
  expected: string;
  stdin: string;
  runtime: Runtime;
  exercise: Exercise;
  quizzes: Quiz[];
  source: string;
  guide?: TopicGuide;
}
export interface ProjectFile {
  name: string;
  starter: string;
  solution: string;
}
export interface Project {
  id: string;
  trackId: string;
  title: string;
  guided: boolean;
  description: string;
  steps: string[];
  acceptance: string[];
  files: ProjectFile[];
  command: string;
}
export interface Course {
  lessons: Lesson[];
  projects: Project[];
}
/** A topic is authored independently; the builder only supplies consistent UI metadata. */
export interface Topic {
  title: string;
  term: string;
  concept: string;
  misconception: string;
  code: string;
  output: string;
  task: string;
  starter?: string;
  solution?: string;
  answer?: string;
  stdin?: string;
  runtime?: Runtime;
}
