const button = document.getElementById("restart");
button.addEventListener("click", async () => {
  button.disabled = true;
  document.getElementById("status").textContent = "正在启动本机服务…";
  try { await window.atelierDesktop.restartBackend(); }
  catch { document.getElementById("status").textContent = "服务未能启动。请检查端口占用后重试；学习数据没有被清除。"; }
  finally { button.disabled = false; }
});
