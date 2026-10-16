import { createServer } from "node:http";
import { expect, it } from "vitest";
import { inspectServer } from "../scripts/launch-app.mjs";
it("recognizes this application and refuses an unrelated service on the same address", async () => {
  let body = '<meta name="application-name" content="Code Atelier" />';
  const server = createServer((_request, response) => {
    response.writeHead(200, { "Content-Type": "text/html" });
    response.end(body);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("missing server address");
  try {
    expect(await inspectServer(`http://127.0.0.1:${address.port}`)).toBe(
      "ready",
    );
    body = "<title>Another app</title>";
    expect(await inspectServer(`http://127.0.0.1:${address.port}`)).toBe(
      "foreign",
    );
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
