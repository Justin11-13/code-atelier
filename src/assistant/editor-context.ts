const editors = new Map<HTMLElement, { code: string; language: string; label: string }>();
export function registerEditor(element: HTMLElement, value: { code: string; language: string; label: string }) {
  editors.set(element, value);
  return () => { editors.delete(element); };
}
export function readEditorContext() {
  const visible = [...editors].filter(([element]) => element.isConnected && !element.closest('[aria-hidden="true"],[hidden]'));
  return {
    code: visible.map(([, value]) => `${value.label} (${value.language})\n${value.code}`).join("\n\n").slice(0,16000),
    mode: "current-page", stdin: "",
    output: [...document.querySelectorAll<HTMLElement>('[role="log"]')].filter((element) => !element.closest('[data-assistant-root]')).map((element) => element.innerText).join("\n").slice(0,6000),
    error: "", execution: "代码和输出取自当前页面；请结合页面中的运行状态判断。",
  };
}
