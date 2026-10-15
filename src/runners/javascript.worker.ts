export {};
const scope = self as unknown as DedicatedWorkerGlobalScope;
scope.onmessage = async (e) => {
  if (e.data.type === "init") {
    scope.postMessage({ type: "ready" });
    return;
  }
  if (e.data.type !== "run") return;
  let length = 0;
  const lines = String(e.data.stdin).split("\n");
  const write = (type: string, ...values: unknown[]) => {
    const text =
      values
        .map((v) =>
          typeof v === "string" ? v : (JSON.stringify(v) ?? String(v)),
        )
        .join(" ") + "\n";
    length += text.length;
    if (length > 10000) throw new Error("输出超过 10,000 字符，已中止。");
    scope.postMessage({ type, text });
  };
  const log = (...values: unknown[]) => write("output", ...values);
  try {
    const AsyncFunction = Object.getPrototypeOf(
      async function () {},
    ).constructor;
    await new AsyncFunction(
      "console",
      "stdin",
      "readline",
      `"use strict";\n${e.data.code}`,
    )(
      {
        log,
        info: log,
        warn: (...values: unknown[]) => write("stderr", ...values),
        error: (...values: unknown[]) => write("stderr", ...values),
      },
      e.data.stdin,
      () => lines.shift(),
    );
    scope.postMessage({ type: "result" });
  } catch (error) {
    scope.postMessage({
      type: "result",
      error:
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : String(error),
    });
  }
};
