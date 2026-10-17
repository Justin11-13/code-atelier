import { useState } from "react";
import { RefreshCw, Power } from "lucide-react";
import styles from "../styles/Assistant.module.css";
export function BackendRecovery({ reconnect, disabled = false }: { reconnect: (restarted?: boolean) => Promise<void>; disabled?: boolean }) {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  async function recover(restart: boolean) {
    if (pending) return;
    setPending(true); setNotice(restart ? "正在重启本机服务…" : "正在重新连接…");
    try {
      if (restart) await window.atelierDesktop?.restartBackend();
      await reconnect(restart); setNotice("本机服务已连接。");
    } catch { setNotice(window.atelierDesktop ? "仍未连接，请重试或检查端口占用。" : "网页版请先在项目目录运行 pnpm dev --port 5174，再重新连接；桌面 App 可直接重启服务。"); }
    finally { setPending(false); }
  }
  return <div className={styles.recovery}><div><button type="button" disabled={pending || disabled} onClick={() => { void recover(false); }}><RefreshCw size={13} />重新连接</button>{window.atelierDesktop && <button type="button" disabled={pending || disabled} onClick={() => { void recover(true); }}><Power size={13} />重启本机服务</button>}</div>{notice && <p role="status">{notice}</p>}</div>;
}
