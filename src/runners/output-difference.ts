import { normalizeOutput } from "../store/data";
/** Find a first difference using the same normalization as the exercise judge. */
export function getOutputDifference(actual: string, expected: string) {
  const normalizedActual = normalizeOutput(actual),
    normalizedExpected = normalizeOutput(expected);
  if (normalizedActual === normalizedExpected) return null;
  const actualLines = normalizedActual.split("\n"),
    expectedLines = normalizedExpected.split("\n");
  let line = 0;
  while (actualLines[line] === expectedLines[line]) line++;
  const actualChars = Array.from(actualLines[line] ?? ""),
    expectedChars = Array.from(expectedLines[line] ?? "");
  let column = 0;
  while (
    column < Math.min(actualChars.length, expectedChars.length) &&
    actualChars[column] === expectedChars[column]
  )
    column++;
  return { line, column, actualLines, expectedLines };
}
