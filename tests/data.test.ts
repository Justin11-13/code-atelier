import { describe, it, expect } from "vitest";
import {
  emptyData,
  validateData,
  mergeData,
  matchesOutput,
} from "../src/store/data";
describe("learning backup integrity", () => {
  it("accepts all five stable quiz IDs while retaining old two-question backups", () => {
    const data = emptyData();
    data.lessons["python-01"] = {
      updatedAt: 1,
      quiz: { "python-01-q1": 0, "python-01-q2": 1, "python-01-q5": 0 },
    };
    expect(validateData(data).lessons["python-01"].quiz).toEqual(
      data.lessons["python-01"].quiz,
    );
    data.lessons["python-01"].quiz!["python-01-q6"] = 0;
    expect(() => validateData(data)).toThrow("无效答题记录");
    delete data.lessons["python-01"].quiz!["python-01-q6"];
    data.lessons["python-01"].quiz!["python-01-q5"] = 2;
    expect(() => validateData(data)).toThrow("无效答题记录");
  });
  it("round trips user drafts and preserves zero quiz answers", () => {
    const data = emptyData();
    data.lessons["python-01"] = {
      draft: "print(1)",
      notes: "My explanation",
      quiz: { "python-01-q1": 0 },
      completion: "passed",
      updatedAt: 10,
    };
    expect(validateData(JSON.parse(JSON.stringify(data)))).toEqual(data);
  });
  it("merges disjoint records and keeps complete local records on conflicts", () => {
    const local = emptyData(),
      incoming = emptyData();
    local.lessons["python-01"] = { draft: "local", updatedAt: 10 };
    incoming.lessons["python-01"] = {
      draft: "import",
      notes: "incoming",
      updatedAt: 20,
    };
    incoming.lessons["php-02"] = { completion: "self", updatedAt: 9 };
    const merged = mergeData(local, incoming);
    expect(merged.lessons["python-01"]).toEqual(local.lessons["python-01"]);
    expect(merged.lessons["php-02"].completion).toBe("self");
    expect(local.lessons["php-02"]).toBeUndefined();
  });
  it.each([
    { version: 2, lessons: {}, projects: {} },
    { version: 1, lessons: { "python-25": { updatedAt: 1 } }, projects: {} },
    {
      version: 1,
      lessons: { "python-01": { updatedAt: 1, quiz: { "python-01-q1": -1 } } },
      projects: {},
    },
    {
      version: 1,
      lessons: { "python-01": { updatedAt: 1, draft: 17 } },
      projects: {},
    },
    {
      version: 1,
      lessons: {},
      projects: {
        "python-guided": {
          steps: [-1],
          complete: true,
          drafts: {},
          updatedAt: 1,
        },
      },
    },
  ])("rejects malformed or unsupported imports: %j", (value) => {
    expect(() => validateData(value)).toThrow();
  });
  it("rejects prototype pollution keys without touching prototypes", () => {
    expect(() =>
      validateData(
        JSON.parse(
          '{"version":1,"lessons":{"__proto__":{"updatedAt":1}},"projects":{}}',
        ),
      ),
    ).toThrow();
    expect({}).not.toHaveProperty("polluted");
  });
  it("compares output without discarding significant leading whitespace", () => {
    expect(matchesOutput("ok\r\n", "ok")).toBe(true);
    expect(matchesOutput(" ok\n", "ok")).toBe(false);
    expect(matchesOutput("3\nundefined", "3")).toBe(false);
  });
});
