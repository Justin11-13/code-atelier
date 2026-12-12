import { useLanguage } from "../language";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import styles from "../styles/Assistant.module.css";
export function BackendRecovery({ reconnect, disabled = false }: { reconnect: () => Promise<void>; disabled?: boolean }) {
  const { tr } = useLanguage();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  async function recover() {
    if (pending) return;
    setPending(true); setNotice("正在重新连接…");
    try {
      await reconnect(); setNotice("本机服务已连接。");
    } catch {
      setNotice(location.port === "5186" ? "请重新打开 Code Atelier 快捷方式，再重新连接。" : tr("请先在项目目录运行 pnpm dev --port") + (location.port || "5174") + tr("，再重新连接。"));
    }
    finally { setPending(false); }
  }
  return <div className={styles.recovery}><div><button type="button" disabled={pending || disabled} onClick={() => { void recover(); }}><RefreshCw size={13} />{tr("重新连接")}</button></div>{notice && <p role="status">{tr(notice)}</p>}</div>;
}
