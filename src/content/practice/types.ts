export interface TheoryPoint {
  term: string;
  explanation: string;
}
export interface PracticeQuestion {
  id: string;
  trackId: string;
  kind: "theory" | "debug" | "intern";
  title: string;
  level: "Degree" | "Intern";
  minutes: number;
  prerequisites: number[];
  prompt: string;
  starter?: string;
  solution?: string;
  expected?: string;
  stdin?: string;
  answer: string[];
  checks: string[];
  rubric: { criterion: string; points: number }[];
  source: string;
}
export interface PracticeTrack {
  trackId: string;
  theory: TheoryPoint[];
  questions: PracticeQuestion[];
}
export type AuthoredQuestion = Omit<
  PracticeQuestion,
  "id" | "trackId" | "source" | "rubric"
> & { criteria: [string, string, string, string] };
/** Only metadata and scoring weights are shared. All prompts, code and theory are authored per language. */
export function practiceTrack(
  trackId: string,
  source: string,
  theory: TheoryPoint[],
  questions: AuthoredQuestion[],
): PracticeTrack {
  return {
    trackId,
    theory,
    questions: questions.map(({ criteria, ...question }) => ({
      ...question,
      id: `${trackId}-${question.kind}`,
      trackId,
      source,
      rubric: criteria.map((criterion, index) => ({
        criterion,
        points: index < 2 ? 3 : 2,
      })),
    })),
  };
}
