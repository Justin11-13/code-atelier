import { expect, it } from "vitest";
import { getOutputDifference } from "../src/runners/output-difference";
it("agrees with judging normalization while retaining leading spaces and internal line breaks", () => {
  expect(getOutputDifference("ok\r\n", "ok   ")).toBeNull();
  expect(getOutputDifference(" Ada\n42\n", "Ada\n42")).toMatchObject({
    line: 0,
    column: 0,
  });
  expect(getOutputDifference("ok\nwrong\n", "ok\nright")).toMatchObject({
    line: 1,
    column: 0,
  });
});
it("counts unicode characters and identifies missing lines or premature line ends", () => {
  expect(getOutputDifference("😀甲a", "😀甲b")).toMatchObject({
    line: 0,
    column: 2,
  });
  expect(getOutputDifference("ab", "abc")).toMatchObject({
    line: 0,
    column: 2,
  });
  expect(getOutputDifference("one", "one\ntwo")).toMatchObject({
    line: 1,
    column: 0,
    actualLines: ["one"],
    expectedLines: ["one", "two"],
  });
});
