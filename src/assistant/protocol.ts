export interface PageScreenshot { dataUrl: string; width: number; height: number; capturedAt: string }
export type AssistantProvider = "codex" | "claude";
export interface AssistantModel { id: string; label: string }
export interface AssistantContext {
  page?: string;
  pagePath?: string;
  screenshot?: PageScreenshot;
  lesson: string;
  explanation: string;
  exercise: string;
  question?: string;
  code?: string;
  stdin?: string;
  output?: string;
  error?: string;
  mode?: string;
  execution?: string;
}
export interface AssistantConnection {
  configured: boolean;
  provider: AssistantProvider;
  model: string;
  providers: { id: AssistantProvider; installed: boolean; version: string; models?: AssistantModel[]; modelSource?: "local-cache" | "cli-aliases" | "none" }[];
}
