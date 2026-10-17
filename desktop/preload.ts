import { contextBridge, ipcRenderer } from "electron";
contextBridge.exposeInMainWorld("atelierDesktop", Object.freeze({
  capturePage: () => ipcRenderer.invoke("atelier:capture-page"),
  restartBackend: () => ipcRenderer.invoke("atelier:restart-backend"),
}));
