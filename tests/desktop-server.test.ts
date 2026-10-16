import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { request } from "node:http";
import { expect, it } from "vitest";
import { startDesktopServer } from "../desktop/server";
it("desktop assets support deep links and WASM, reject missing files, traversal and foreign Hosts, and stop cleanly", async () => {
  const root = resolve(".cache/desktop-server-test", String(Date.now()));
  await mkdir(root, { recursive: true });
  await writeFile(resolve(root, "index.html"), "<title>Code Atelier</title>");
  await writeFile(
    resolve(root, "runtime.wasm"),
    new Uint8Array([0, 97, 115, 109]),
  );
  const local = await startDesktopServer({
    directory: root,
    workspace: root,
    port: 0,
  });
  try {
    expect(
      await (await fetch(local.origin + "/practice/python-intern")).text(),
    ).toContain("Code Atelier");
    expect(
      (await fetch(local.origin + "/runtime.wasm")).headers.get("content-type"),
    ).toBe("application/wasm");
    expect((await fetch(local.origin + "/missing.js")).status).toBe(404);
    expect((await fetch(local.origin + "/api/missing")).status).toBe(404);
    expect((await fetch(local.origin + "/%2e%2e%5cpackage.json")).status).toBe(
      403,
    );
    const foreignHost = await new Promise<number | undefined>(
      (done, reject) => {
        const req = request(
          local.origin,
          { headers: { Host: "attacker.example" } },
          (res) => {
            res.resume();
            done(res.statusCode);
          },
        );
        req.on("error", reject);
        req.end();
      },
    );
    expect(foreignHost).toBe(403);
    expect((await fetch(local.origin, { method: "POST" })).status).toBe(405);
    expect(
      (
        await fetch(local.origin + "/api/assistant/chat", {
          method: "POST",
          headers: {
            origin: "https://attacker.example",
            "Content-Type": "application/json",
          },
          body: "{}",
        })
      ).status,
    ).toBe(403);
  } finally {
    await local.close();
  }
  await expect(fetch(local.origin)).rejects.toThrow();
});
