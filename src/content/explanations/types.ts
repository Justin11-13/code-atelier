import type { CodeStep } from "../types";

export interface ProjectGuide {
  overview: string;
  terms: { term: string; explanation: string }[];
  /** Each name must match a real reference file; ranges refer to that file. */
  files: Record<string, CodeStep[]>;
  commandWalkthrough: CodeStep[];
  trace: string[];
  theory: string[];
}

export interface PracticeGuide {
  /** Explain the defect in the supplied starter before showing its correction. */
  starterWalkthrough: CodeStep[];
  solutionWalkthrough: CodeStep[];
  trace: string[];
}
