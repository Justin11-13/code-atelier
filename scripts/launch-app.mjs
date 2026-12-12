import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const origin = "http://127.0.0.1:5186";
export async function inspectServer(address = origin) {
  try {
    const response = await fetch(address, {
      signal: AbortSignal.timeout(1500),
      redirect: "error",
    });
    const body = await response.text();
    return response.ok &&
      /<meta\s+name="application-name"\s+content="Code Atelier"/.test(body)
      ? "ready"
      : "foreign";
  } catch (error) {
    return error?.cause?.code === "ECONNREFUSED" ? "missing" : "unreachable";
  }
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const status = await inspectServer();
  console.log(status, origin);
  process.exitCode = status === "ready" ? 0 : 1;
}
