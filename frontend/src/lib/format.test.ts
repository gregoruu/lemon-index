import { expect, test } from "vitest";
import { formatCount, formatPercent, formatRatio, formatWholePercent } from "./format";

test("formats a rate as a percent with one decimal", () => {
  const percent = formatPercent(0.062);

  expect(percent).toBe("6.2%");
});

test("rounds a rate to one decimal", () => {
  const percent = formatPercent(0.0471);

  expect(percent).toBe("4.7%");
});

test("separates the thousands of a count with a comma", () => {
  const count = formatCount(12345);

  expect(count).toBe("12,345");
});

test("formats a rate as a whole percent", () => {
  const percent = formatWholePercent(0.2);

  expect(percent).toBe("20%");
});

test("rounds a rate to a whole percent", () => {
  const percent = formatWholePercent(0.2233);

  expect(percent).toBe("22%");
});

test("formats a ratio with two decimals", () => {
  const ratio = formatRatio(0.8345);

  expect(ratio).toBe("0.83");
});

test("keeps the zeros of a round ratio", () => {
  const ratio = formatRatio(1);

  expect(ratio).toBe("1.00");
});
