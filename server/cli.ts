import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { delimiter, join, resolve } from "node:path";
export type CliProvider = "codex" | "claude";
export interface CliCommand {
  file: string;
  prefix: string[];
}
export interface CliResult {
  stdout: string;
  stderr: string;
  code: number | null;
}
export type CliExecutor = (
  command: CliCommand,
  args: string[],
  input: string,
  signal: AbortSignal,
  cwd: string,
) => Promise<CliResult>;
export function findCli(
  provider: CliProvider,
  searchPath = process.env.PATH ?? "",
  platform = process.platform,
): CliCommand | undefined {
  for (const directory of searchPath.split(delimiter).filter(Boolean)) {
    const dir = directory.replace(/^"|"$/g, "");
    const native = join(
      dir,
      platform === "win32" ? provider + ".exe" : provider,
    );
    if (existsSync(native)) return { file: native, prefix: [] };
    // Invoke npm's JS entry directly on Windows, without .cmd/.ps1 or a shell.
    if (platform === "win32") {
      if (provider === "codex") {
        const target = process.arch === "arm64" ? "aarch64" : "x86_64";
        const bundle =
          process.arch === "arm64" ? "codex-win32-arm64" : "codex-win32-x64";
        const binary = join(
          dir,
          "node_modules/@openai/codex/node_modules/@openai",
          bundle,
          "vendor",
          target + "-pc-windows-msvc",
          "bin/codex.exe",
        );
        if (existsSync(binary)) return { file: binary, prefix: [] };
      }
      const script =
        provider === "codex"
          ? join(dir, "node_modules/@openai/codex/bin/codex.js")
          : join(dir, "node_modules/@anthropic-ai/claude-code/cli.js");
      if (existsSync(script))
        return { file: process.execPath, prefix: [script] };
    }
  }
}
export const executeCli: CliExecutor = (command, args, input, signal, cwd) =>
  new Promise((done, reject) => {
    if (signal.aborted) {
      reject(new Error("aborted"));
      return;
    }
    const childEnv = { ...process.env };
    // Electron is also the bundled Node runtime for npm CLI wrappers.
    if (process.versions.electron && command.file === process.execPath)
      childEnv.ELECTRON_RUN_AS_NODE = "1";
    delete childEnv.CODEX_THREAD_ID;
    delete childEnv.CLAUDECODE;
    const child = spawn(command.file, [...command.prefix, ...args], {
      cwd,
      env: childEnv,
      shell: false,
      windowsHide: true,
      detached: process.platform !== "win32",
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "",
      stderr = "",
      overflow = false;
    const kill = () => {
      if (!child.pid || child.exitCode !== null || child.signalCode !== null)
        return;
      if (process.platform === "win32") {
        const killer = spawn(
          "taskkill.exe",
          ["/PID", String(child.pid), "/T", "/F"],
          { windowsHide: true, shell: false, stdio: "ignore" },
        );
        killer.on("error", () => child.kill());
        killer.on("close", (code) => {
          if (code !== 0) child.kill();
        });
      } else {
        try {
          process.kill(-child.pid, "SIGTERM");
        } catch {
          child.kill();
        }
      }
    };
    signal.addEventListener("abort", kill, { once: true });
    const collect = (chunk: string, error: boolean) => {
      if (overflow) return;
      if (stdout.length + stderr.length + chunk.length > 2_000_000) {
        overflow = true;
        kill();
        return;
      }
      if (error) stderr += chunk;
      else stdout += chunk;
    };
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => collect(chunk, false));
    child.stderr.on("data", (chunk: string) => collect(chunk, true));
    child.stdin.on("error", () => {
      /* close/error supplies the actionable process result. */
    });
    child.on("error", (error) => {
      signal.removeEventListener("abort", kill);
      reject(error);
    });
    child.on("close", (code) => {
      signal.removeEventListener("abort", kill);
      if (overflow) reject(new Error("CLI_OUTPUT_LIMIT"));
      else done({ stdout, stderr, code });
    });
    child.stdin.end(input);
  });
export function cliArguments(
  provider: CliProvider,
  model: string,
  instruction: string,
  imagePath?: string,
  imageInput = false,
): string[] {
  if (provider === "claude")
    return [
      "--print",
      "--output-format",
      imageInput ? "stream-json" : "json",
      ...(imageInput ? ["--input-format", "stream-json", "--verbose"] : []),
      "--no-session-persistence",
      "--safe-mode",
      "--tools",
      "",
      "--strict-mcp-config",
      "--mcp-config",
      '{"mcpServers":{}}',
      "--disable-slash-commands",
      "--permission-mode",
      "plan",
      "--system-prompt",
      instruction,
      ...(model ? ["--model", model] : []),
    ];
  return [
    "exec",
    "--ignore-user-config",
    "--ephemeral",
    "--json",
    "--skip-git-repo-check",
    "--sandbox",
    "read-only",
    "--color",
    "never",
    ...[
      "shell_tool",
      "apps",
      "browser_use",
      "computer_use",
      "multi_agent",
      "plugins",
      "hooks",
      "memories",
      "code_mode_host",
      "view_image",
      "image_generation",
      "workspace_dependencies",
    ].flatMap((feature) => ["--disable", feature]),
    "-c",
    'approval_policy="never"',
    "-c",
    'web_search="disabled"',
    "-c",
    "project_doc_max_bytes=0",
    "-c",
    'model_reasoning_effort="low"',
    "-c",
    "developer_instructions=" + JSON.stringify(instruction),
    ...(model ? ["--model", model] : []),
    ...(imagePath ? ["--image", imagePath, "--"] : []),
    "-",
  ];
}
export function parseCliAnswer(
  provider: CliProvider,
  output: string,
): { answer: string; truncated: boolean } {
  let answer = "";
  if (provider === "claude") {
    let data;
    try { data = JSON.parse(output); }
    catch { data = output.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line)).reverse().find((event) => event.type === "result"); }
    if (!data) throw new Error("CLI_EMPTY_ANSWER");
    if (data.is_error) throw new Error("CLI_REPORTED_ERROR");
    answer = data.result;
  } else {
    for (const line of output.split(/\r?\n/).filter(Boolean)) {
      let event;
      try {
        event = JSON.parse(line);
      } catch {
        continue;
      }
      if (
        event.type === "item.completed" &&
        event.item?.type === "agent_message"
      )
        answer += (answer ? "\n\n" : "") + event.item.text;
      if (event.type === "turn.failed" || event.type === "error")
        throw new Error("CLI_REPORTED_ERROR");
    }
  }
  if (typeof answer !== "string" || !answer.trim())
    throw new Error("CLI_EMPTY_ANSWER");
  return { answer: answer.slice(0, 16000), truncated: answer.length > 16000 };
}
export async function assistantDirectory() {
  const cwd = resolve(".cache/assistant-workspace");
  await mkdir(cwd, { recursive: true });
  return cwd;
}
