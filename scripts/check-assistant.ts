import {
  assistantDirectory,
  cliArguments,
  executeCli,
  findCli,
  parseCliAnswer,
} from "../server/cli";
import { tutorInstruction, classifyCliError } from "../server/assistant";
const requested = process.argv[2];
if (requested && !["codex", "claude"].includes(requested))
  throw new Error("Usage: pnpm check:assistant [codex|claude]");
for (const provider of ["codex", "claude"] as const) {
  if (requested && requested !== provider) continue;
  const command = findCli(provider);
  if (!command) {
    console.log(`${provider}: UNVERIFIED — CLI not found`);
    process.exitCode = 1;
    continue;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);
  try {
    const result = await executeCli(
      command,
      cliArguments(provider, "", tutorInstruction),
      JSON.stringify({
        context: {
          lesson: "Python 第一课",
          explanation: "字符串使用引号，print 写入标准输出。",
          exercise: "输出问候语",
          code: "print(Hello)",
          error: "NameError: name 'Hello' is not defined",
        },
        conversation: [
          {
            role: "user",
            content:
              "为什么报错？请用最多三句话解释并给一个提示，不要调用任何工具。",
          },
        ],
      }),
      controller.signal,
      await assistantDirectory(),
    );
    if (result.code !== 0) {
      console.log(`${provider}: FAILED (exit ${result.code})`);
      console.log(
        classifyCliError(result.stderr + "\n" + result.stdout, provider)
          .message,
      );
      process.exitCode = 1;
      continue;
    }
    const answer = parseCliAnswer(provider, result.stdout).answer;
    if (!/Hello|引号|字符串|变量/.test(answer))
      throw new Error("Answer did not address the sample lesson");
    console.log(
      `${provider}: PASS — real authenticated CLI response\n${answer}\n`,
    );
  } catch (error) {
    console.log(
      `${provider}: FAILED — ${error instanceof Error ? error.message : "unknown error"}`,
    );
    process.exitCode = 1;
  } finally {
    clearTimeout(timer);
  }
}
