import { pathToFileURL } from "node:url";

// Invoked only by the native App over a private IPC channel, using its bundled Node runtime.
if (!process.send || !process.argv[3]) throw new Error("Start the live server from Code Atelier.");
const port = Number(process.argv[2]);
let server;
let closing = false;
async function close() {
  if (closing) return;
  closing = true;
  try {
    server?.httpServer?.closeAllConnections();
    await server?.close();
  } finally { process.exit(0); }
}
process.on("message", (message) => { if (message?.type === "stop") void close(); });
process.on("disconnect", () => void close());
process.on("SIGTERM", () => void close());
process.on("SIGINT", () => void close());
try {
  const { createServer } = await import(pathToFileURL(process.argv[3]).href);
  server = await createServer({ server: { host: "127.0.0.1", port, strictPort: true } });
  if (closing) { await server.close(); process.exit(0); }
  await server.listen();
  process.send({ type: "ready" });
} catch (error) {
  process.send({ type: "failed", error: String(error).slice(0, 2000) }, () => process.exit(1));
}
