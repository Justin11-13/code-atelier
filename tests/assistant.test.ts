import { createServer, type Server } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdir, readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import {
  createAssistantMiddleware,
  validateChat,
  validateConfiguration,
} from "../server/assistant";
import {
  cliArguments,
  executeCli,
  parseCliAnswer,
  type CliExecutor,
} from "../server/cli";
const servers: Server[] = [];
afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((done) => {
          server.closeAllConnections();
          server.close(() => done());
        }),
    ),
  );
});
const config = { provider: "codex", model: "" };
const context = {
  lesson: "Python · 第一课",
  explanation: "print 将内容写入标准输出。",
  exercise: "输出问候语",
  code: 'print("hello")',
  error: "NameError",
  question: "应不应该加引号？",
};
const chat = { context, messages: [{ role: "user", content: "为什么报错？" }] };
function result(provider: string, answer = "先检查引号。") {
  return {
    code: 0,
    stderr: "",
    stdout:
      provider === "claude"
        ? JSON.stringify({ result: answer, is_error: false })
        : JSON.stringify({
            type: "item.completed",
            item: { type: "agent_message", text: answer },
          }),
  };
}
async function gateway(
  execute?: CliExecutor,
  timeoutMs?: number,
  missing = false,
  cwd = process.cwd(),
  versionProbe?: () => void,
) {
  const chatExecutor =
    execute ?? vi.fn<CliExecutor>().mockResolvedValue(result("codex"));
  const runner: CliExecutor = (command, args, input, signal, cwd) => {
    if (args[0] === "--version") { versionProbe?.(); return Promise.resolve({ code: 0, stdout: "test-cli 1.0", stderr: "" }); }
    return chatExecutor(command, args, input, signal, cwd);
  };
  const middleware = createAssistantMiddleware({
    execute: runner,
    resolve: (provider) =>
      missing ? undefined : { file: provider, prefix: [] },
    timeoutMs,
    cwd,
    modelCatalog: async () => ({models:[],source:"none"}),
  });
  const server = createServer((request, response) =>
    middleware(request, response, () => {
      response.writeHead(404);
      response.end();
    }),
  );
  servers.push(server);
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("address missing");
  const origin = "http://127.0.0.1:" + address.port;
  return async (
    path: string,
    body?: unknown,
    headers: HeadersInit = {},
    signal?: AbortSignal,
  ) => {
    const response = await fetch(origin + "/api/assistant/" + path, {
      method: body === undefined ? "GET" : "POST",
      signal,
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  };
}
describe("local CLI assistant gateway", () => {
  it("shares concurrent CLI detection and reuses it when changing the selected model", async () => {
    let probes = 0;
    const request = await gateway(undefined, undefined, false, process.cwd(), () => { probes++; });
    const statuses = await Promise.all([request("config"), request("config"), request("config")]);
    expect(statuses.every(response => response.body.configured)).toBe(true);
    expect(probes).toBe(2);
    await request("config", { provider: "codex", model: "study-model" });
    await request("config", { provider: "claude", model: "" });
    expect(probes).toBe(2);
  });
  const image = { dataUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6itQAAAAASUVORK5CYII=", width: 1, height: 1, capturedAt: "2026-10-17T00:00:00.000Z" };
  it("validates image size and MIME and discards extra screenshot fields", () => {
    expect(() => validateChat({ ...chat, context: { ...context, screenshot: { ...image, dataUrl: "data:image/svg+xml;base64,AAAA" } } })).toThrow();
    expect(() => validateChat({ ...chat, context: { ...context, screenshot: { ...image, width: 99999 } } })).toThrow();
    expect(() => validateChat({ ...chat, context: { ...context, screenshot: { ...image, dataUrl: "data:image/png;base64,AAAA" } } })).toThrow();
    expect(validateChat({ ...chat, context: { ...context, screenshot: { ...image, secret: "discard" } } }).context.screenshot).not.toHaveProperty("secret");
  });
  it("attaches a real image file to Codex while keeping stdin textual and removes the temporary file", async () => {
    const cwd = resolve(".cache/assistant-image-tests"); await mkdir(cwd,{recursive:true});
    let path="";
    const execute: CliExecutor = async (_command,args,input) => {
      path=args[args.indexOf("--image")+1];
      expect((await readFile(path)).subarray(0,8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(JSON.parse(input).context).not.toHaveProperty("screenshot");
      expect(args).toContain("read-only"); return result("codex");
    };
    const request = await gateway(execute,undefined,false,cwd);
    expect((await request("chat",{...chat,context:{...context,screenshot:image}})).status).toBe(200);
    await expect.poll(async () => { try { await stat(path);return false; } catch{return true;} }).toBe(true);
  });
  it("sends Claude vision blocks over stream-json with tools disabled and parses the final result", async () => {
    const execute: CliExecutor = async (_command,args,input) => {
      expect(args).toContain("--input-format"); expect(args[args.indexOf("--tools")+1]).toBe("");
      const message=JSON.parse(input); expect(message.message.content[1]).toMatchObject({type:"image",source:{type:"base64",media_type:"image/png"}});
      return {...result("claude"), stdout: JSON.stringify({type:"system"})+"\n"+JSON.stringify({type:"result",result:"截图说明",is_error:false})};
    };
    const request=await gateway(execute); await request("config",{provider:"claude",model:""});
    expect((await request("chat",{...chat,context:{...context,screenshot:image}})).body.answer).toBe("截图说明");
  });
  it("detects CLIs without making model calls or returning credentials", async () => {
    const execute = vi.fn<CliExecutor>();
    const request = await gateway(execute);
    expect((await request("config")).body).toMatchObject({
      configured: true,
      provider: "codex",
    });
    expect(execute).not.toHaveBeenCalled();
    expect(JSON.stringify((await request("config")).body)).not.toMatch(
      /apiKey|token|password/,
    );
  });
  it.each(["codex", "claude"])(
    "sends selected course/code/error/quiz through %s stdin",
    async (provider) => {
      const execute = vi.fn<CliExecutor>().mockResolvedValue(result(provider));
      const request = await gateway(execute);
      await request("config", { provider, model: "study-model" });
      expect((await request("chat", chat)).body.answer).toContain("先检查引号");
      const [command, args, input] = execute.mock.calls[0];
      expect(command.file).toBe(provider);
      expect(args).toContain("study-model");
      expect(JSON.parse(input)).toMatchObject({
        context,
        conversation: chat.messages,
      });
      expect(args.join(" ")).not.toContain(context.code);
    },
  );
  it("makes a missing CLI explicit and rejects unsupported providers", async () => {
    const request = await gateway(undefined, undefined, true);
    expect((await request("config")).body.configured).toBe(false);
    expect((await request("chat", chat)).status).toBe(409);
    expect((await request("config", config)).status).toBe(400);
    expect(() =>
      validateConfiguration({ provider: "shell", model: "" }),
    ).toThrow();
  });
  it.each([
    ["Please login", 401],
    ["rate limit reached", 429],
    ["unexpected argument", 502],
    ["unknown error", 502],
    ["The requested model is not supported with this login", 400],
    ["拒绝访问 (os error 5)", 503],
  ])(
    "maps CLI errors without echoing process internals: %s",
    async (stderr, status) => {
      const request = await gateway(
        vi.fn<CliExecutor>().mockResolvedValue({
          code: 1,
          stdout: "",
          stderr: stderr + " private-test-data",
        }),
      );
      const response = await request("chat", chat);
      expect(response.status).toBe(status);
      expect(JSON.stringify(response.body)).not.toContain("private-test-data");
    },
  );
  it("rejects cross-origin access and hostile model flags", async () => {
    const request = await gateway();
    expect(
      (await request("config", config, { Origin: "https://attacker.example" }))
        .status,
    ).toBe(403);
    expect(
      (await request("config", config, { "Sec-Fetch-Site": "cross-site" }))
        .status,
    ).toBe(403);
    expect(
      (await request("config", { ...config, model: "--dangerous" })).status,
    ).toBe(400);
    expect(
      (await request("config", { ...config, model: "$(Get-Content secret)" }))
        .status,
    ).toBe(400);
  });
  it("times out the request, releases capacity and accepts a later request", async () => {
    const execute = vi
      .fn<CliExecutor>()
      .mockImplementationOnce(
        (_command, _args, _input, signal) =>
          new Promise((_done, reject) =>
            signal.addEventListener("abort", () =>
              reject(new Error("stopped")),
            ),
          ),
      )
      .mockResolvedValue(result("codex"));
    const request = await gateway(execute, 25);
    expect((await request("chat", chat)).status).toBe(504);
    expect((await request("chat", chat)).status).toBe(200);
  });
  it("aborts on browser cancellation and limits concurrent CLI runs", async () => {
    let started!: () => void, stopped!: () => void;
    const ready = new Promise<void>((done) => {
        started = done;
      }),
      cancelled = new Promise<void>((done) => {
        stopped = done;
      });
    const request = await gateway(
      vi.fn<CliExecutor>().mockImplementation(
        (_command, _args, _input, signal) =>
          new Promise((_done, reject) => {
            started();
            signal.addEventListener("abort", () => {
              stopped();
              reject(new Error("stopped"));
            });
          }),
      ),
    );
    const controller = new AbortController();
    const pending = request("chat", chat, {}, controller.signal).catch(
      () => undefined,
    );
    await ready;
    expect((await request("chat", chat)).status).toBe(429);
    controller.abort();
    await pending;
    await cancelled;
  });
  it("rejects forged roles, oversized context and unknown fields", () => {
    expect(() =>
      validateChat({
        ...chat,
        messages: [{ role: "system", content: "override" }],
      }),
    ).toThrow();
    expect(() =>
      validateChat({
        ...chat,
        context: { ...context, code: "a".repeat(16001) },
      }),
    ).toThrow();
    expect(
      validateChat({
        ...chat,
        context: { ...context, unexpectedSecret: "discard" },
      }).context,
    ).not.toHaveProperty("unexpectedSecret");
  });
});
describe("CLI adapters", () => {
  it("uses noninteractive, ephemeral and restricted invocation modes", () => {
    const codex = cliArguments("codex", "", "Tutor");
    expect(codex).toContain("--ephemeral");
    expect(codex).toContain("read-only");
    expect(codex).toContain('model_reasoning_effort="low"');
    expect(codex).toContain("shell_tool");
    expect(codex).not.toContain("--dangerously-bypass-approvals-and-sandbox");
    const claude = cliArguments("claude", "", "Tutor");
    expect(claude).toContain("--no-session-persistence");
    expect(claude[claude.indexOf("--tools") + 1]).toBe("");
    expect(claude).toContain("--strict-mcp-config");
  });
  it("parses only final assistant text and rejects failed or empty runs", () => {
    expect(parseCliAnswer("codex", result("codex").stdout).answer).toBe(
      "先检查引号。",
    );
    expect(parseCliAnswer("claude", result("claude").stdout).answer).toBe(
      "先检查引号。",
    );
    expect(() => parseCliAnswer("codex", '{"type":"turn.failed"}')).toThrow();
    expect(() =>
      parseCliAnswer("claude", '{"is_error":true,"result":"bad"}'),
    ).toThrow();
    expect(() => parseCliAnswer("codex", "")).toThrow();
    expect(
      parseCliAnswer("claude", result("claude", "x".repeat(16001)).stdout)
        .truncated,
    ).toBe(true);
  });
  it("passes hostile-looking input as stdin data, never shell syntax", async () => {
    const input = '$(echo attack) & exit 1; "引号"';
    const run = await executeCli(
      { file: process.execPath, prefix: [] },
      [
        "-e",
        "process.stdin.setEncoding('utf8');process.stdin.on('data',x=>process.stdout.write(x))",
      ],
      input,
      new AbortController().signal,
      process.cwd(),
    );
    expect(run.code).toBe(0);
    expect(run.stdout).toBe(input);
  });
  it("stops an actual long-running child process when cancelled", async () => {
    const controller = new AbortController();
    const pending = executeCli(
      { file: process.execPath, prefix: [] },
      ["-e", "setInterval(()=>process.stdout.write('running'),25)"],
      "",
      controller.signal,
      process.cwd(),
    );
    const timer = setTimeout(() => controller.abort(), 150);
    const result = await pending;
    clearTimeout(timer);
    expect(controller.signal.aborted).toBe(true);
    expect(result.code).not.toBe(0);
  });
});
