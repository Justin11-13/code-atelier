import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { practiceQuestions } from "../src/content/practice";
import { getTrack } from "../src/content/catalog";
import { matchesOutput } from "../src/store/data";
const root = resolve(".cache/practice-checks");
await mkdir(root, { recursive: true });
const commands: Record<string, string> = {
  python: "python",
  javascript: process.execPath,
  php: "php",
  csharp: "dotnet",
  vb: "dotnet",
  sql: "python",
  c: "gcc",
  cpp: "g++",
  java: "java",
  r: "Rscript",
  rust: "rustc",
};
const env = {
  ...process.env,
  DOTNET_CLI_HOME: join(root, "dotnet-home"),
  DOTNET_CLI_TELEMETRY_OPTOUT: "1",
  DOTNET_NOLOGO: "1",
  DOTNET_GENERATE_ASPNET_CERTIFICATE: "false",
  DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE: "true",
  MSBuildEnableWorkloadResolver: "false",
};
let passed = 0,
  failed = 0,
  unverified = 0;
for (const question of practiceQuestions.filter((item) => item.solution)) {
  if (question.trackId === "three") {
    console.log(`BROWSER ${question.id}: scene lifecycle requires Playwright`);
    continue;
  }
  const tool = commands[question.trackId];
  const available = spawnSync(tool, ["--version"], {
    encoding: "utf8",
    timeout: 10000,
    windowsHide: true,
  });
  if (available.error || available.status !== 0) {
    console.log(`UNVERIFIED ${question.id}: ${tool} not available`);
    unverified++;
    continue;
  }
  const directory = join(root, question.id);
  await mkdir(directory, { recursive: true });
  const code = question.solution!;
  let command = tool,
    args: string[] = [],
    input = question.stdin ?? "";
  const run = (cmd: string, parameters: string[]) =>
    execFileSync(cmd, parameters, {
      cwd: directory,
      env,
      encoding: "utf8",
      timeout: 90000,
      windowsHide: true,
    });
  try {
    const id = question.trackId;
    if (id === "sql") {
      args = [
        "-c",
        'import sqlite3,sys\nc=sqlite3.connect(":memory:",isolation_level=None)\nbuffer=""\nfor char in sys.stdin.read():\n buffer+=char\n if char==";" and sqlite3.complete_statement(buffer):\n  cursor=c.execute(buffer)\n  if cursor.description:\n   for row in cursor: print("|".join("" if x is None else str(x) for x in row))\n  buffer=""\n',
      ];
      input = code;
    } else if (id === "csharp" || id === "vb") {
      const vb = id === "vb",
        project = join(directory, vb ? "Practice.vbproj" : "Practice.csproj");
      await writeFile(
        project,
        `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework><ImplicitUsings>${vb ? "disable" : "enable"}</ImplicitUsings><UseSharedCompilation>false</UseSharedCompilation><NuGetAudit>false</NuGetAudit></PropertyGroup></Project>`,
      );
      await writeFile(join(directory, vb ? "Program.vb" : "Program.cs"), code);
      run(tool, [
        "restore",
        project,
        "--ignore-failed-sources",
        "--verbosity",
        "quiet",
      ]);
      args = [
        "run",
        "--no-restore",
        "--project",
        project,
        "--verbosity",
        "quiet",
      ];
    } else if (["c", "cpp", "rust"].includes(id)) {
      const file = join(directory, `main.${getTrack(id)!.extension}`),
        executable = join(directory, "practice.exe");
      await writeFile(file, code);
      run(tool, [
        ...(id === "rust"
          ? ["--edition", "2021"]
          : [`-std=${id === "cpp" ? "c++20" : "c17"}`, "-Wall", "-Wextra"]),
        file,
        "-o",
        executable,
      ]);
      command = executable;
    } else {
      const file = join(
        directory,
        id === "java"
          ? "Main.java"
          : `practice.${id === "javascript" ? "mjs" : getTrack(id)!.extension}`,
      );
      await writeFile(file, code);
      args = [file];
    }
    const raw = execFileSync(command, args, {
      cwd: directory,
      input,
      env,
      encoding: "utf8",
      timeout: 90000,
      windowsHide: true,
    });
    const output = raw
      .split(/\r?\n/)
      .filter((line) => !line.includes(": warning "))
      .join("\n");
    if (!matchesOutput(output, question.expected!))
      throw new Error(
        `expected ${JSON.stringify(question.expected)}, received ${JSON.stringify(output)}`,
      );
    console.log(`PASS ${question.id}`);
    passed++;
  } catch (error) {
    console.error(`FAIL ${question.id}: ${String(error)}`);
    failed++;
  }
}
console.log(
  `Practice references: ${passed} passed, ${failed} failed, ${unverified} unverified.`,
);
if (failed) process.exitCode = 1;
