import { expect, test } from "vitest";
import { formatCount, formatPercent } from "./format";

test("formats a rate as a percent with one decimal", () => {
  expect(formatPercent(0.062)).toBe("6,2%");
});

test("rounds a rate to one decimal", () => {
  expect(formatPercent(0.0471)).toBe("4,7%");
});

test("separates the thousands of a count with a no-break space", () => {
  expect(formatCount(12345)).toBe("12\u00a0345");
});
