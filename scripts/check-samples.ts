import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { allCourses } from "./courses";
import { matchesOutput } from "../src/store/data";
const root = resolve(".cache/samples");
await mkdir(root, { recursive: true });
await mkdir(join(root, "tmp"), { recursive: true });
const courses = await allCourses();
let passed = 0;
let failed = 0;
const trackIndex = process.argv.indexOf("--track");
const onlyTrack = trackIndex < 0 ? undefined : process.argv[trackIndex + 1];
const withGuides = process.argv.includes("--guides");
if (trackIndex >= 0 && !courses.some((c) => c.lessons[0].trackId === onlyTrack))
  throw new Error("Unknown --track value");
const available = (cmd: string) =>
  !spawnSync(cmd, ["--version"], { encoding: "utf8", timeout: 10000 }).error;
const tools = {
  python: available("python"),
  php: available("php"),
  dotnet: available("dotnet"),
  java: available("java"),
  c: available("gcc"),
  cpp: available("g++"),
  r: available("Rscript"),
  rust: available("rustc"),
};
console.log("Detected tools:", tools);
const env = {
  ...process.env,
  TEMP: join(root, "tmp"),
  TMP: join(root, "tmp"),
  DOTNET_CLI_HOME: join(root, "dotnet-home"),
  DOTNET_SKIP_FIRST_TIME_EXPERIENCE: "1",
  DOTNET_CLI_TELEMETRY_OPTOUT: "1",
  DOTNET_NOLOGO: "1",
  DOTNET_GENERATE_ASPNET_CERTIFICATE: "false",
  DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE: "true",
  MSBuildEnableWorkloadResolver: "false",
};
const verified = new Set<string>();
let reused = 0;
for (const course of courses) {
  const id = course.lessons[0].trackId;
  const dir = join(root, id);
  await mkdir(dir, { recursive: true });
  if (onlyTrack && id !== onlyTrack) continue;
  if (id === "javascript" || id === "three") {
    console.log(`${id}: browser examples are checked by Playwright`);
    continue;
  }
  const tool =
    id === "sql" ? "python" : ["csharp", "vb"].includes(id) ? "dotnet" : id;
  if (!tools[tool as keyof typeof tools]) {
    console.log(`UNVERIFIED ${id}: toolchain not installed`);
    continue;
  }
  let dotnetProject = "";
  if (tool === "dotnet") {
    const isVB = id === "vb";
    dotnetProject = join(dir, isVB ? "Practice.vbproj" : "Practice.csproj");
    await writeFile(
      dotnetProject,
      `<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework><ImplicitUsings>${isVB ? "disable" : "enable"}</ImplicitUsings><Nullable>${isVB ? "disable" : "enable"}</Nullable><UseSharedCompilation>false</UseSharedCompilation><NuGetAudit>false</NuGetAudit></PropertyGroup></Project>`,
    );
    execFileSync(
      "dotnet",
      [
        "restore",
        dotnetProject,
        "--ignore-failed-sources",
        "--verbosity",
        "quiet",
      ],
      { cwd: dir, encoding: "utf8", timeout: 60000, env, windowsHide: true },
    );
  }
  for (const lesson of course.lessons) {
    const cases = [
      { mode: "example", code: lesson.code, expected: lesson.expected, stdin: lesson.stdin },
      { mode: "solution", code: lesson.exercise.solution, expected: lesson.exercise.expected, stdin: lesson.exercise.stdin },
      ...(withGuides ? (lesson.guide?.variations ?? []).map((example, index) => ({ mode: `guide-${index + 1}`, code: example.code, expected: example.expected, stdin: example.stdin ?? "" })) : []),
    ];
    for (const sample of cases) {
      const { mode, expected, stdin } = sample;
      if (expected === undefined) { failed++; console.error(`FAIL ${lesson.id} ${mode}: missing expected output`); continue; }
      let code = sample.code;
      const signature =
        id + "\n" + code + "\n" + expected + "\n" + stdin;
      if (verified.has(signature)) {
        reused++;
        continue;
      }
      const base = join(dir, lesson.id + "-" + mode);
      let command = "";
      let args: string[] = [];
      if (id === "python") {
        // The browser supports top-level await. Match it in a native async entrypoint.
        if (/^await main\(\)/m.test(code))
          code = code.replace(/^await main\(\)/m, "asyncio.run(main())");
        await writeFile(base + ".py", code);
        command = "python";
        args = [base + ".py"];
      } else if (id === "php") {
        await writeFile(base + ".php", code);
        command = "php";
        args = [base + ".php"];
      } else if (id === "sql") {
        command = "python";
        args = [
          "-c",
          'import sqlite3,sys\nc=sqlite3.connect(":memory:", isolation_level=None)\ncode=sys.stdin.read()\nbuffer=""\nfor char in code:\n buffer+=char\n if char==";" and sqlite3.complete_statement(buffer):\n  cursor=c.execute(buffer)\n  if cursor.description:\n   for row in cursor: print("|".join("" if x is None else str(x) for x in row))\n  buffer=""\n',
        ];
      } else if (tool === "dotnet") {
        await writeFile(
          join(dir, id === "vb" ? "Program.vb" : "Program.cs"),
          code,
        );
        command = "dotnet";
        args = [
          "run",
          "--no-restore",
          "--project",
          dotnetProject,
          "--verbosity",
          "quiet",
        ];
      } else if (id === "java") {
        await writeFile(join(dir, "Main.java"), code);
        command = "java";
        args = [join(dir, "Main.java")];
      } else if (id === "r") {
        await writeFile(base + ".R", code);
        command = "Rscript";
        args = [base + ".R"];
      } else if (["c", "cpp", "rust"].includes(id)) {
        const ext = id === "cpp" ? "cpp" : id === "rust" ? "rs" : "c";
        await writeFile(base + "." + ext, code);
        const executable = base + ".exe";
        try {
          execFileSync(
            id === "cpp" ? "g++" : id === "rust" ? "rustc" : "gcc",
            [
              ...(id === "rust"
                ? ["--edition", "2021"]
                : [
                    "-std=" + (id === "cpp" ? "c++20" : "c17"),
                    "-Wall",
                    "-Wextra",
                  ]),
              base + "." + ext,
              "-o",
              executable,
            ],
            { cwd: dir, encoding: "utf8", timeout: 30000 },
          );
          command = executable;
        } catch (error) {
          failed++;
          console.error(`FAIL ${lesson.id} ${mode}: ${String(error)}`);
          continue;
        }
      }
      try {
        const raw = execFileSync(command, args, {
          cwd: dir,
          input: id === "sql" ? code : stdin,
          encoding: "utf8",
          timeout: 60000,
          env,
          windowsHide: true,
        });
        // SDK startup/build diagnostics are not part of application stdout.
        const output =
          tool === "dotnet"
            ? raw
                .split(/\r?\n/)
                .filter(
                  (line) =>
                    !line.includes(": warning ") &&
                    !line.startsWith("Welcome to .NET") &&
                    !line.startsWith("----------------") &&
                    !line.startsWith("SDK Version:") &&
                    !line.startsWith("Learn ") &&
                    !line.startsWith("Read ") &&
                    !line.startsWith("Use ") &&
                    !line.startsWith("Explore ") &&
                    !line.startsWith("Find ") &&
                    !line.startsWith("Write ") &&
                    !line.startsWith("Report "),
                )
                .join("\n")
                .trim()
            : raw;
        if (!matchesOutput(output, expected))
          throw new Error(
            `expected ${JSON.stringify(expected)}, got ${JSON.stringify(output)}`,
          );
        passed++;
        verified.add(signature);
      } catch (error) {
        failed++;
        console.error(`FAIL ${lesson.id} ${mode}: ${String(error)}`);
      }
    }
  }
  console.log(`${id}: examples and solutions checked`);
}
console.log(
  `Native samples: ${passed} executions passed, ${reused} identical reference solutions verified by reuse, ${failed} failed. Missing toolchains are unverified.`,
);
if (failed) process.exitCode = 1;
