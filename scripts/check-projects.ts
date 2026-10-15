import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
import { allCourses } from "./courses";
const root = resolve(".cache/project-checks", String(Date.now()));
await mkdir(root, { recursive: true });
const env = {
  ...process.env,
  DOTNET_CLI_HOME: resolve(".cache/samples/dotnet-home"),
  DOTNET_CLI_TELEMETRY_OPTOUT: "1",
  DOTNET_NOLOGO: "1",
  DOTNET_GENERATE_ASPNET_CERTIFICATE: "false",
  DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE: "true",
  MSBuildEnableWorkloadResolver: "false",
};
let count = 0;
for (const course of await allCourses())
  for (const project of course.projects) {
    if (!["python", "php", "csharp", "vb", "sql"].includes(project.trackId))
      continue;
    const directory = join(root, project.id);
    await mkdir(directory, { recursive: true });
    for (const file of project.files)
      await writeFile(join(directory, file.name), file.solution);
    const run = (command: string, args: string[], input?: string) =>
      execFileSync(command, args, {
        cwd: directory,
        encoding: "utf8",
        input,
        env,
        timeout: 90000,
        windowsHide: true,
      }).replace(/\r\n/g, "\n");
    if (project.id === "python-guided") {
      assert.match(
        run("python", ["ledger.py", "add", "book", "7.50"]),
        /Total: 7\.50/,
      );
      assert.match(run("python", ["ledger.py", "list"]), /book: 7\.50/);
      const invalid = spawnSync("python", ["ledger.py", "add", "bad", "NaN"], {
        cwd: directory,
        encoding: "utf8",
      });
      assert.equal(invalid.status, 1);
      assert.match(run("python", ["ledger.py", "list"]), /Total: 7\.50/);
    } else if (project.id === "python-independent") {
      assert.equal(
        run("python", ["analyze.py", "sales.csv"]).trim(),
        "book: 10.00\npen: 2.00",
      );
      await writeFile(
        join(directory, "invalid.csv"),
        "category,amount\nbook,NaN\n",
      );
      assert.equal(
        spawnSync("python", ["analyze.py", "invalid.csv"], { cwd: directory })
          .status,
        1,
      );
    } else if (project.trackId === "php") {
      for (const file of project.files.filter((f) => f.name.endsWith(".php")))
        assert.match(run("php", ["-l", file.name]), /No syntax errors/);
    } else if (["csharp", "vb"].includes(project.trackId)) {
      const file =
        project.trackId === "vb" ? "Practice.vbproj" : "Practice.csproj";
      run("dotnet", [
        "restore",
        file,
        "--ignore-failed-sources",
        "--verbosity",
        "quiet",
        "-p:NuGetAudit=false",
      ]);
      const execute = (args: string[]) =>
        run("dotnet", [
          "run",
          "--no-restore",
          "--project",
          file,
          "--verbosity",
          "quiet",
          "-p:UseSharedCompilation=false",
          "--",
          ...args,
        ]);
      if (project.id === "csharp-guided") {
        assert.match(execute(["add", "book", "7.50"]), /Total: 7\.50/);
        assert.match(execute(["list"]), /book: 7\.50/);
      }
      if (project.id === "csharp-independent")
        assert.match(execute(["sample.txt"]), /2 lines, 4 words/);
      if (project.id === "vb-guided")
        assert.match(execute(["grades.csv"]), /Average: 75\.00/);
      if (project.id === "vb-independent")
        assert.match(execute(["sales.csv"]), /book: 10\.00[\s\S]*pen: 2\.00/);
    } else if (project.trackId === "sql") {
      const code = project.files[0].solution;
      const sql = `import sqlite3,sys\nc=sqlite3.connect(":memory:",isolation_level=None)\nc.executescript(sys.stdin.read())\n`;
      const assertion = project.guided
        ? 'assert c.execute("SELECT COUNT(*) FROM loans WHERE returned IS NULL").fetchone()[0]==2\nassert c.execute("SELECT COUNT(*) FROM loans WHERE returned IS NULL AND due<\'2026-01-10\'").fetchone()[0]==1'
        : 'assert c.execute("SELECT SUM(qty*price) FROM lines").fetchone()[0]==38';
      run("python", ["-c", sql + assertion], code);
    }
    count++;
    console.log(`PASS ${project.id}`);
  }
console.log(
  `${count} native project references checked. Browser projects are checked by Playwright; absent native toolchains remain unverified.`,
);
