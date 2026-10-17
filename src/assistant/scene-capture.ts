const captures = new WeakMap<HTMLCanvasElement, () => Promise<Blob>>();
export function registerSceneCapture(canvas: HTMLCanvasElement, capture: () => Promise<Blob>) {
  captures.set(canvas, capture);
  return () => captures.delete(canvas);
}
export async function captureScene(canvas: HTMLCanvasElement) { return captures.get(canvas)?.(); }
