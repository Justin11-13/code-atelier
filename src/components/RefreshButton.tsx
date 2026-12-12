import { useLanguage } from "../language";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RotateCw, X } from "lucide-react";
import { useStore } from "../store/Store";
import styles from "../styles/RefreshButton.module.css";

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export function RefreshButton() {
  const { tr } = useLanguage();
  const store = useStore();
  const latest = useRef(store);
  latest.current = store;
  const mounted = useRef(true);
  const waiting = useRef(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [needsDownload, setNeedsDownload] = useState(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const refresh = async () => {
    if (waiting.current) return;
    waiting.current = true;
    setRefreshing(true);
    setError("");
    setNeedsDownload(false);
    const started = performance.now();
    try {
      // Input handlers save immediately. Wait for React to commit their state and
      // for the latest IndexedDB transaction to finish before leaving the page.
      await frame();
      while (mounted.current) {
        const localError = document.querySelector<HTMLElement>("[data-refresh-error]")?.dataset.refreshError;
        if (localError) {
          setNeedsDownload(true);
          throw new Error(localError);
        }
        const snapshot = latest.current;
        if (snapshot.saveStatus === "error" || snapshot.error) {
          throw new Error("学习记录暂未保存。请先导出当前数据备份，再重试刷新。");
        }
        if (snapshot.ready && snapshot.saveStatus === "saved") {
          await frame();
          await frame();
          if (!mounted.current) return;
          // Editing may continue while saving; only reload the exact state whose
          // transaction completed, rather than an earlier saved generation.
          if (latest.current.data === snapshot.data && latest.current.saveStatus === "saved" && !latest.current.error && !document.querySelector("[data-refresh-error]")) {
            window.location.reload();
            return;
          }
        }
        if (performance.now() - started > 8000) {
          throw new Error("保存尚未完成，已暂停刷新。请稍后重试，或先导出当前数据。");
        }
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
    } catch (reason) {
      if (mounted.current) setError(reason instanceof Error ? reason.message : "无法完成刷新，请先备份当前数据。");
    } finally {
      waiting.current = false;
      if (mounted.current) setRefreshing(false);
    }
  };

  return (
    <div className={styles.control}>
      <button
        type="button"
        className={styles.button}
        aria-label={tr("刷新页面")}
        title={tr("保存记录并刷新当前页面；AI 对话与运行结果会清空")}
        aria-busy={refreshing}
        disabled={refreshing}
        onClick={() => void refresh()}
      >
        <RotateCw size={16} aria-hidden="true" />
        <span>{refreshing ? tr("正在保存") : tr("刷新页面")}</span>
      </button>
      {refreshing && <span className={styles.srOnly} role="status">{tr("正在保存学习记录，完成后刷新页面。")}</span>}
      {error && (
        <div className={styles.message} role="alert">
          <p>{tr(error)}</p>
          <div>
            {needsDownload ? (
              <button type="button" className={styles.download} onClick={() => {
                const download = document.querySelector<HTMLButtonElement>('button[data-download-graphics]');
                download?.focus({ preventScroll: false });
                download?.click();
              }}>{tr("下载未保存的图形源码")}</button>
            ) : <Link to="/settings" onClick={() => setError("")}>{tr("导出学习数据")}</Link>}
            <button className="iconButton" type="button" aria-label={tr("关闭刷新提示")} onClick={() => setError("")}><X size={15} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
