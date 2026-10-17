import { describe, expect, it } from "vitest";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseCodexModels, readModelCatalog } from "../server/models";

describe("CLI model dropdown catalog", () => {
  it("exposes only visible valid model IDs and public names, removing duplicates", () => {
    expect(parseCodexModels({ identity: "private identity", models: [
      { slug: "test-code", display_name: "Test Code", visibility: "list", internal_prompt: "private prompt" },
      { slug: "hidden-model", display_name: "Hidden", visibility: "hide" },
      { slug: "--bad-flag", visibility: "list" },
      { slug: "$(bad)", visibility: "list" },
      { slug: "test-code", display_name: "Test Code", visibility: "list" },
      { slug: "another-model", visibility: "list" },
    ] })).toEqual([{ id: "test-code", label: "Test Code" }, { id: "another-model", label: "another-model" }]);
  });
  it("leaves CLI default usable when the Codex cache is missing or malformed", async () => {
    const directory = resolve(".cache/model-tests", crypto.randomUUID());
    expect(await readModelCatalog("codex", directory)).toEqual({ models: [], source: "none" });
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory,"models_cache.json"), "{broken");
    expect(await readModelCatalog("codex", directory)).toEqual({ models: [], source: "none" });
    expect(parseCodexModels(null)).toEqual([]);
    expect(parseCodexModels({models:"invalid"})).toEqual([]);
  });
  it("reads a local cache without returning any other fields", async () => {
    const directory = resolve(".cache/model-tests", crypto.randomUUID());
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory,"models_cache.json"), JSON.stringify({ identity:"private", models:[{slug:"test-code",display_name:"Test Code",visibility:"list",extra:"private"}] }));
    expect(await readModelCatalog("codex", directory)).toEqual({source:"local-cache",models:[{id:"test-code",label:"Test Code"}]});
  });
  it("provides stable Claude CLI aliases without claiming account availability", async () => {
    expect(await readModelCatalog("claude")).toEqual({source:"cli-aliases",models:[{id:"sonnet",label:"Sonnet"},{id:"opus",label:"Opus"},{id:"haiku",label:"Haiku"}]});
  });
});
