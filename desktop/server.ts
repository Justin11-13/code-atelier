import { createServer, type Server } from "node:http";
import { createReadStream } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { createAssistantMiddleware } from "../server/assistant";

const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};
const inside = (root: string, target: string) => {
  const path = relative(root, target);
  return path !== ".." && !path.startsWith(".." + sep) && !isAbsolute(path);
};
/** Serve only packaged assets and the existing loopback-only tutor contract. */
export async function startDesktopServer(options: {
  directory: string;
  workspace: string;
  port?: number;
}): Promise<{ server: Server; origin: string; close: () => Promise<void> }> {
  const directory = await realpath(options.directory);
  const assistant = createAssistantMiddleware({ cwd: options.workspace });
  const server = createServer((request, response) => {
    if (
      !/^127\.0\.0\.1:\d+$/.test(request.headers.host ?? "") ||
      request.headers["sec-fetch-site"] === "cross-site"
    ) {
      response.writeHead(403).end("Local app requests only");
      return;
    }
    assistant(request, response, () => {
      void (async () => {
        if (!["GET", "HEAD"].includes(request.method ?? "")) {
          response.writeHead(405, { Allow: "GET, HEAD" }).end();
          return;
        }
        let pathname: string;
        try {
          pathname = decodeURIComponent((request.url ?? "/").split("?")[0]);
        } catch {
          response.writeHead(400).end();
          return;
        }
        const target = resolve(directory, "." + pathname);
        if (pathname.includes("\0") || !inside(directory, target)) {
          response.writeHead(403).end();
          return;
        }
        let file = target;
        let info = await stat(file).catch(() => undefined);
        if (!info?.isFile()) {
          // Missing assets must fail instead of receiving HTML as JS/WASM.
          if (extname(pathname) || pathname.startsWith("/api/")) {
            response.writeHead(404).end();
            return;
          }
          file = resolve(directory, "index.html");
          info = await stat(file);
        }
        if (!inside(directory, await realpath(file))) {
          response.writeHead(403).end();
          return;
        }
        response.writeHead(200, {
          "Content-Type": mime[extname(file)] ?? "application/octet-stream",
          "Content-Length": info.size,
          "Cache-Control": "no-cache",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "no-referrer",
        });
        if (request.method === "HEAD") {
          response.end();
          return;
        }
        await pipeline(createReadStream(file), response);
      })().catch(() => {
        if (!response.headersSent)
          response.writeHead(500).end("Unable to load app asset");
        else response.destroy();
      });
    });
  });
  await new Promise<void>((done, reject) => {
    server.once("error", reject);
    server.listen(options.port ?? 5186, "127.0.0.1", () => {
      server.off("error", reject);
      done();
    });
  });
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Desktop server address missing");
  return {
    server,
    origin: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise((done, reject) => {
        // Closing responses also cancels pending tutor subprocesses.
        server.closeAllConnections();
        if (!server.listening) { done(); return; }
        server.close((error) => (error ? reject(error) : done()));
      }),
  };
}
