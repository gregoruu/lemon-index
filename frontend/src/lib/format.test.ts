import { expect, test } from "vitest";
import { formatCount, formatPercent } from "./format";

test("formats a rate as a percent with one decimal", () => {
  const percent = formatPercent(0.062);

  expect(percent).toBe("6,2%");
});

test("rounds a rate to one decimal", () => {
  const percent = formatPercent(0.0471);

  expect(percent).toBe("4,7%");
});

test("separates the thousands of a count with a no-break space", () => {
  const count = formatCount(12345);

  expect(count).toBe("12\u00a0345");
});
