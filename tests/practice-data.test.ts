import { expect, it } from "vitest";
import { emptyData, mergeData, validateData } from "../src/store/data";
it("retains old v1 backups and round-trips independent advanced answers, code and rubric evidence", () => {
  expect(
    validateData({ version: 1, lessons: {}, projects: {} }).practice,
  ).toEqual({});
  const data = emptyData();
  data.practice!["python-intern"] = {
    answer: "金额使用整数分，拒绝 bool。",
    code: "print(1)",
    checked: [0, 2],
    updatedAt: 1,
  };
  expect(validateData(JSON.parse(JSON.stringify(data))).practice).toEqual(
    data.practice,
  );
  const incoming = emptyData();
  incoming.practice!["python-intern"] = {
    answer: "imported",
    checked: [1],
    updatedAt: 2,
  };
  incoming.practice!["sql-theory"] = {
    answer: "NULL uses three-valued logic",
    checked: [],
    updatedAt: 3,
  };
  expect(mergeData(data, incoming).practice!["python-intern"]).toEqual(
    data.practice!["python-intern"],
  );
  expect(mergeData(data, incoming).practice!["sql-theory"].answer).toContain(
    "NULL",
  );
});
it("rejects malformed advanced record identities, scores and text", () => {
  for (const [id, record] of [
    ["python-other", { answer: "x", checked: [], updatedAt: 1 }],
    ["python-intern", { answer: "x", checked: [0, 0], updatedAt: 1 }],
    ["python-debug", { answer: "x", checked: [4], updatedAt: 1 }],
    ["sql-theory", { answer: 3, checked: [], updatedAt: 1 }],
    ["r-intern", { answer: "x", checked: [], updatedAt: -1 }],
  ] as const) {
    expect(() =>
      validateData({
        version: 1,
        lessons: {},
        projects: {},
        practice: { [id]: record },
      }),
    ).toThrow();
  }
});
