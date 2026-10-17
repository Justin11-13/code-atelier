import type { Course } from "./types";
const modules = import.meta.glob<{ default: Course }>("./tracks/*.ts");
const cache = new Map<string, Promise<Course>>();
const resolved = new Map<string, Course>();
const listeners = new Set<(id: string) => void>();
export function subscribeCourseUpdates(listener: (id: string) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function getCachedCourse(id: string): Course | undefined { return resolved.get(id); }
export function loadCourse(id: string): Promise<Course> {
  const loader = modules[`./tracks/${id}.ts`];
  if (!loader) return Promise.reject(new Error("找不到这条学习路线。"));
  if (!cache.has(id))
    cache.set(
      id,
      loader()
        .then((m) => { resolved.set(id, m.default); return m.default; })
        .catch((error) => {
          cache.delete(id);
          throw error;
        }),
    );
  return cache.get(id)!;
}

// A data-only edit updates readers without keeping a stale resolved course or
// reloading the document, editor draft, notes, or active assistant conversation.
if (import.meta.hot) {
  import.meta.hot.accept([
    "./tracks/python.ts", "./tracks/php.ts", "./tracks/javascript.ts", "./tracks/csharp.ts",
    "./tracks/three.ts", "./tracks/c.ts", "./tracks/cpp.ts", "./tracks/java.ts",
    "./tracks/vb.ts", "./tracks/r.ts", "./tracks/sql.ts", "./tracks/rust.ts",
  ], updates => {
    for (const module of updates) {
      const course = module?.default as Course | undefined;
      const id = course?.lessons[0]?.trackId;
      if (!id || !course) continue;
      resolved.set(id, course);
      cache.set(id, Promise.resolve(course));
      listeners.forEach(listener => listener(id));
    }
  });
}
