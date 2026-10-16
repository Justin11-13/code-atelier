export type AssistantProvider = "codex" | "claude";
export interface AssistantContext {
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
  providers: { id: AssistantProvider; installed: boolean; version: string }[];
}
