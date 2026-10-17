import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { startLiveDesktopServer } from "../desktop/live-server";

async function fixture() {
  const root = resolve(".cache/live-server-test", crypto.randomUUID());
  await mkdir(resolve(root, "scripts"), { recursive: true });
  await writeFile(resolve(root, "package.json"), JSON.stringify({ name: "code-atelier", type: "module", private: true }));
  await copyFile("scripts/desktop-live-server.mjs", resolve(root, "scripts/desktop-live-server.mjs"));
  await writeFile(resolve(root, "vite.config.mjs"), "export default { optimizeDeps: { noDiscovery: true, include: [] } };");
  await writeFile(resolve(root, "index.html"), '<meta name="application-name" content="Code Atelier"><script type="module" src="/main.js"></script>');
  await writeFile(resolve(root, "main.js"), 'document.body.dataset.value = "before";');
  return root;
}
async function availablePort() {
  const probe = createServer();
  await new Promise<void>(done => probe.listen(0, "127.0.0.1", done));
  const address = probe.address();
  if (!address || typeof address === "string") throw new Error("QA port missing");
  await new Promise<void>(done => probe.close(() => done()));
  return address.port;
}
it("live desktop serves source changes and releases only its own backend on close and restart", async () => {
  const directory = await fixture();
  const port = await availablePort();
  const options = { directory, port };
  let local = await startLiveDesktopServer(options);
  try {
    expect(await (await fetch(local.origin + "/learn/python/1")).text()).toContain("/@vite/client");
    expect(await (await fetch(local.origin + "/main.js")).text()).toContain('"before"');
    await writeFile(resolve(directory, "main.js"), 'document.body.dataset.value = "after";');
    await expect.poll(async () => (await fetch(local.origin + "/main.js")).text()).toContain('"after"');
    await local.close();
    await expect(fetch(local.origin)).rejects.toThrow();
    // The existing reconnect contract can start a fresh owned live server on the same origin.
    local = await startLiveDesktopServer(options);
    expect(await (await fetch(local.origin + "/main.js")).text()).toContain('"after"');
  } finally { await local.close(); }
  await expect(fetch(local.origin)).rejects.toThrow();
}, 30000);

it("an occupied port fails without accepting or stopping the other listener", async () => {
  const directory = await fixture();
  const owner = createServer((_request, response) => response.end("QA port owner"));
  await new Promise<void>(done => owner.listen(0, "127.0.0.1", done));
  const address = owner.address();
  if (!address || typeof address === "string") throw new Error("QA port missing");
  try {
    await expect(startLiveDesktopServer({ directory, port: address.port })).rejects.toThrow(/already in use|启动/);
    expect(await (await fetch(`http://127.0.0.1:${address.port}`)).text()).toBe("QA port owner");
  } finally { await new Promise<void>(done => { owner.close(() => done()); owner.closeAllConnections(); }); }
}, 20000);

it("a foreign source project and invalid ports are rejected before launch", async () => {
  const directory = await fixture();
  await expect(startLiveDesktopServer({ directory, port: 1 })).rejects.toThrow("端口无效");
  await writeFile(resolve(directory, "package.json"), '{"name":"other-project"}');
  await expect(startLiveDesktopServer({ directory, port: 5199 })).rejects.toThrow("不是 Code Atelier");
});
