import type { PracticeGuide, ProjectGuide } from "./types";
import type { CodeStep } from "../types";

export interface ReferenceGuides {
  projects: Record<string, ProjectGuide>;
  practice: Record<string, PracticeGuide>;
  comparisons: Record<string, Record<string, CodeStep[]>>;
}
const pending = new Map<string, Promise<ReferenceGuides>>();
const resolved = new Map<string, ReferenceGuides>();
const listeners = new Set<() => void>();
export function subscribeReferenceUpdates(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
const groupFor = (trackId: string) => trackId === "python" ? "python" : ["javascript", "three"].includes(trackId) ? "web" : ["c", "cpp", "java", "rust"].includes(trackId) ? "systems" : "managed-data";

export function getCachedReferenceGuides(trackId: string) {
  return resolved.get(groupFor(trackId));
}

if (import.meta.hot) {
  import.meta.hot.accept(["./python.ts", "./web.ts", "./systems.ts", "./managed-data.ts"], updates => {
    const [python, web, systems, managed] = updates;
    const replacements: [string, ReferenceGuides | undefined][] = [
      ["python", python && { projects: python.pythonProjectGuides, practice: python.pythonPracticeGuides, comparisons: python.pythonComparisonGuides }],
      ["web", web && { projects: web.webProjectGuides, practice: web.webPracticeGuides, comparisons: web.webComparisonGuides }],
      ["systems", systems && { projects: systems.systemProjectGuides, practice: systems.systemPracticeGuides, comparisons: systems.systemComparisonGuides }],
      ["managed-data", managed && { projects: managed.managedProjectGuides, practice: managed.managedPracticeGuides, comparisons: managed.managedComparisonGuides }],
    ];
    for (const [group, guides] of replacements) {
      if (!guides) continue;
      resolved.set(group, guides); pending.set(group, Promise.resolve(guides));
    }
    listeners.forEach(listener => listener());
  });
}
export function loadReferenceGuides(trackId: string): Promise<ReferenceGuides> {
  const group = groupFor(trackId);
  const cached = pending.get(group);
  if (cached) return cached;
  const request = (async () => {
    if (group === "python") {
      const m = await import("./python"); return { projects: m.pythonProjectGuides, practice: m.pythonPracticeGuides, comparisons: m.pythonComparisonGuides };
    }
    if (group === "web") {
      const m = await import("./web"); return { projects: m.webProjectGuides, practice: m.webPracticeGuides, comparisons: m.webComparisonGuides };
    }
    if (group === "systems") {
      const m = await import("./systems"); return { projects: m.systemProjectGuides, practice: m.systemPracticeGuides, comparisons: m.systemComparisonGuides };
    }
    const m = await import("./managed-data"); return { projects: m.managedProjectGuides, practice: m.managedPracticeGuides, comparisons: m.managedComparisonGuides };
  })().then(guides => { resolved.set(group, guides); return guides; }).catch(error => { pending.delete(group); throw error; });
  pending.set(group, request);
  return request;
}
