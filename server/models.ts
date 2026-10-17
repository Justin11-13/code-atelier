import { readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import type { AssistantProvider, AssistantModel } from "../src/assistant/protocol.ts";

export interface ModelCatalog { models: AssistantModel[]; source: "local-cache" | "cli-aliases" | "none" }
const modelId = /^[a-zA-Z0-9][\w./:@-]{0,119}$/;

export function parseCodexModels(value: unknown): AssistantModel[] {
  if (!value || typeof value !== "object" || !("models" in value) || !Array.isArray(value.models)) return [];
  const unique = new Map<string, AssistantModel>();
  for (const item of value.models.slice(0, 500)) {
    if (!item || typeof item !== "object" || item.visibility !== "list" || typeof item.slug !== "string" || !modelId.test(item.slug)) continue;
    const label = typeof item.display_name === "string" && item.display_name.trim() ? item.display_name.slice(0, 100) : item.slug;
    unique.set(item.slug, { id: item.slug, label });
  }
  return [...unique.values()].slice(0, 100);
}

/** Read only public model names, never auth.json or CLI settings. Missing caches
 * leave the default model usable, with no fabricated account availability. */
export async function readModelCatalog(provider: AssistantProvider, codexHome = process.env.CODEX_HOME || join(homedir(), ".codex")): Promise<ModelCatalog> {
  if (provider === "claude") return { source: "cli-aliases", models: [
    { id: "sonnet", label: "Sonnet" }, { id: "opus", label: "Opus" }, { id: "haiku", label: "Haiku" },
  ] };
  try {
    const path = join(codexHome, "models_cache.json");
    if ((await stat(path)).size > 2_000_000) return { models: [], source: "none" };
    const models = parseCodexModels(JSON.parse(await readFile(path, "utf8")));
    return { models, source: models.length ? "local-cache" : "none" };
  } catch { return { models: [], source: "none" }; }
}
