import { tracks } from "../src/content/catalog";
import type { Course } from "../src/content/types";
export async function allCourses(): Promise<Course[]> {
  return Promise.all(
    tracks.map(
      async (t) =>
        (await import(`../src/content/tracks/${t.id}.ts`)).default as Course,
    ),
  );
}
