export interface PageScreenshot { dataUrl: string; width: number; height: number; capturedAt: string }
export interface DesktopBridge {
  capturePage: () => Promise<PageScreenshot>;
  restartBackend: () => Promise<{ ready: boolean; origin: string }>;
}
declare global { interface Window { atelierDesktop?: DesktopBridge } }
