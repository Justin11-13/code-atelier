export function readPageContext(): { page: string; pagePath: string } {
  const root = document.querySelector("main");
  if (!root) return { page: document.title, pagePath: location.pathname };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const lines: string[] = [];
  let length = 0;
  while (walker.nextNode() && length < 10000) {
    const parent = walker.currentNode.parentElement;
    if (!parent || parent.closest('script,style,pre,code,textarea,input,select,[contenteditable],.monaco-editor,[data-assistant-root],[data-assistant-private],[role="log"],#lesson-notes,[hidden],[aria-hidden="true"]') || !parent.getClientRects().length) continue;
    const value = walker.currentNode.textContent?.replace(/\s+/g, " ").trim();
    if (value) { lines.push(value); length += value.length; }
  }
  return { page: lines.join("\n").slice(0,10000), pagePath: (location.pathname + location.search).slice(0,500) };
}
