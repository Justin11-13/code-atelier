import type { Course } from "./types";
const modules = import.meta.glob<{ default: Course }>("./tracks/*.ts");
const cache = new Map<string, Promise<Course>>();
export function loadCourse(id: string): Promise<Course> {
  const loader = modules[`./tracks/${id}.ts`];
  if (!loader) return Promise.reject(new Error("找不到这条学习路线。"));
  if (!cache.has(id))
    cache.set(
      id,
      loader()
        .then((m) => m.default)
        .catch((error) => {
          cache.delete(id);
          throw error;
        }),
    );
  return cache.get(id)!;
}
