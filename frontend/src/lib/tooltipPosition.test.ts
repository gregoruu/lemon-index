import { expect, test } from "vitest";
import { tooltipPosition } from "./tooltipPosition";

const viewport = { width: 1000, height: 700 };
const tooltip = { width: 300, height: 120 };

test("places the tooltip below and right of the pointer", () => {
  const position = tooltipPosition({ x: 100, y: 100 }, tooltip, viewport);

  expect(position).toEqual({ x: 114, y: 114 });
});

test("places the tooltip left of the pointer near the right edge", () => {
  const position = tooltipPosition({ x: 900, y: 100 }, tooltip, viewport);

  expect(position).toEqual({ x: 586, y: 114 });
});

test("places the tooltip above the pointer near the bottom edge", () => {
  const position = tooltipPosition({ x: 100, y: 650 }, tooltip, viewport);

  expect(position).toEqual({ x: 114, y: 516 });
});

test("keeps a tooltip inside the screen when it fits on neither side", () => {
  const wideTooltip = { width: 900, height: 120 };

  const position = tooltipPosition({ x: 500, y: 100 }, wideTooltip, viewport);

  expect(position).toEqual({ x: 8, y: 114 });
});

test("keeps a tooltip below the top edge when it fits neither above nor below", () => {
  const tallTooltip = { width: 300, height: 600 };

  const position = tooltipPosition({ x: 100, y: 300 }, tallTooltip, viewport);

  expect(position).toEqual({ x: 114, y: 8 });
});
