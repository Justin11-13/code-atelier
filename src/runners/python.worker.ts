import type { PyodideInterface } from "pyodide";
export {};
const scope = self as unknown as DedicatedWorkerGlobalScope;
let python: PyodideInterface;
scope.onmessage = async (e) => {
  if (e.data.type === "init") {
    try {
      const moduleURL = `${e.data.baseURL}runtime/pyodide/pyodide.mjs`;
      const { loadPyodide } = await import(/* @vite-ignore */ moduleURL);
      python = await loadPyodide({
        indexURL: `${e.data.baseURL}runtime/pyodide/`,
      });
      scope.postMessage({ type: "ready" });
    } catch (error) {
      scope.postMessage({
        type: "result",
        error: `Python 加载失败：${String(error)}`,
      });
    }
    return;
  }
  if (e.data.type !== "run") return;
  let length = 0;
  const lines = String(e.data.stdin).split("\n");
  const output = (text: string) => {
    length += text.length + 1;
    if (length > 10000) throw new Error("输出超过 10,000 字符，已中止。");
    scope.postMessage({ type: "output", text: text + "\n" });
  };
  python.setStdout({ batched: output });
  python.setStderr({
    batched: (text) => {
      length += text.length + 1;
      if (length > 10000) throw new Error("输出超过 10,000 字符，已中止。");
      scope.postMessage({ type: "stderr", text: text + "\n" });
    },
  });
  python.setStdin({ stdin: () => lines.shift() });
  const globals = python.globals.get("dict")();
  try {
    await python.runPythonAsync(e.data.code, { globals });
    scope.postMessage({ type: "result" });
  } catch (error) {
    scope.postMessage({ type: "result", error: String(error) });
  } finally {
    globals.destroy();
  }
};
