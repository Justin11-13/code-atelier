import { Component, type ReactNode } from "react";
import { BackendRecovery } from "./BackendRecovery";
export class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <section style={{ padding: 32 }} role="alert"><h1>页面暂时未能载入。</h1><p>检查本机服务后重新连接。学习记录会保留。</p><BackendRecovery reconnect={async () => { const response = await fetch("/api/assistant/config", { signal: AbortSignal.timeout(8000) }); if (!response.ok) throw new Error("Backend unavailable"); window.location.reload(); }} /></section>;
  }
}
