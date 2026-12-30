import { expect, test } from "vitest";
import { areaPath, gridRates, linePath, pointAt, shownAges } from "./ageCurve";

const ages = [
  { age: 4, vehicles: 500, failureRate: 0, faultGroups: [] },
  { age: 5, vehicles: 500, failureRate: 0.1, faultGroups: [] },
  { age: 6, vehicles: 500, failureRate: 0.2, faultGroups: [] },
];
const size = { width: 200, height: 100, highestRate: 0.2 };

test("places the ages evenly and higher rates higher", () => {
  expect(pointAt(ages, 0, size)).toEqual({ x: 0, y: 100 });
  expect(pointAt(ages, 1, size)).toEqual({ x: 100, y: 50 });
  expect(pointAt(ages, 2, size)).toEqual({ x: 200, y: 0 });
});

test("moves along the line between two ages and stops at the ends", () => {
  expect(pointAt(ages, 0.5, size)).toEqual({ x: 50, y: 75 });
  expect(pointAt(ages, 9, size)).toEqual({ x: 200, y: 0 });
});

test("draws the line and the area under it", () => {
  expect(linePath(ages, size)).toBe("M0.0,100.0L100.0,50.0L200.0,0.0");
  expect(areaPath(ages, size)).toBe("M0.0,100.0L100.0,50.0L200.0,0.0V100H0Z");
});

test("leaves out cars older than 30", () => {
  const old = { age: 31, vehicles: 500, failureRate: 0.2, faultGroups: [] };

  expect(shownAges([...ages, old])).toEqual(ages);
});

test("draws a grid line above the highest rate", () => {
  expect(gridRates([{ age: 25, vehicles: 500, failureRate: 0.25, faultGroups: [] }])).toHaveLength(4);
});
