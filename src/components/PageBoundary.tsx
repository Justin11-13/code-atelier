import { useLanguage } from "../language";
import { Component, type ReactNode } from "react";
import { BackendRecovery } from "./BackendRecovery";
type Props = { children: ReactNode; resetKey: string };
type State = { failed: boolean; resetKey: string };
export class PageBoundary extends Component<Props, State> {
  state = { failed: false, resetKey: this.props.resetKey };
  static getDerivedStateFromProps(props: Props, state: State) {
    return props.resetKey === state.resetKey ? null : { failed: false, resetKey: props.resetKey };
  }
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <Failure />;
  }
}

function Failure() {
  const { tr } = useLanguage();
  return <section style={{ padding: 32 }} role="alert"><h1>{tr("页面暂时未能载入。")}</h1><p>{tr("检查本机服务后重新连接。学习记录会保留。")}</p><BackendRecovery reconnect={async () => { const response = await fetch("/api/assistant/config", { signal: AbortSignal.timeout(8000) }); if (!response.ok) throw new Error("Backend unavailable"); window.location.reload(); }} /></section>;
}
