import { expect, test } from "vitest";
import type { PlacedCar } from "./compare";
import { firstRowCount, yearsRows } from "./compareTable";
import { yearSpans } from "@/lib/model/registrationYears";

function placed(slot: number, years: [number, number][]): PlacedCar {
  const rates = years.map(([fromYear, toYear]) => ({
    fromYear,
    toYear,
    vehicles: 500,
    failedVehicles: 50,
    failureRate: 0.1,
    lower: 0.08,
    upper: 0.12,
    averageFailureRate: 0.1,
    comparison: "ABOUT_AVERAGE" as const,
  }));
  const spans = yearSpans(rates, []);
  return { slot, car: { key: `${slot}`, make: "Make", model: "Model", spans, faultGroups: [] } };
}

function shape(placedCars: PlacedCar[]) {
  return yearsRows(placedCars).map(({ label, cells }) => {
    const texts = cells.map(({ span, rowCount }) => `${span?.label ?? "none"} x${rowCount}`);
    return [label, ...texts];
  });
}

test("lists the newest years first and skips years without any result", () => {
  const rows = shape([placed(0, [[2004, 2004], [2010, 2010]])]);

  expect(rows).toEqual([
    ["2010", "2010 x1"],
    ["2004", "2004 x1"],
  ]);
});

test("stretches joined years over the single years of another car", () => {
  const rows = shape([placed(0, [[2005, 2006]]), placed(1, [[2005, 2005], [2006, 2006]])]);

  expect(rows).toEqual([
    ["2006", "2005–2006 x2", "2006 x1"],
    ["2005", "2005 x1"],
  ]);
});

test("keeps years that every car has joined in one row", () => {
  const rows = shape([placed(0, [[1960, 1983], [1984, 1984]]), placed(1, [[1984, 1984]])]);

  expect(rows).toEqual([
    ["1984", "1984 x1", "1984 x1"],
    ["1983 and older", "1983 and older x1", "none x1"],
  ]);
});

test("splits years that overlap only partly", () => {
  const rows = shape([placed(0, [[2004, 2006]]), placed(1, [[2005, 2008]])]);

  expect(rows).toEqual([
    ["2007–2008", "none x1", "2005–2008 x2"],
    ["2005–2006", "2004–2006 x2"],
    ["2004", "none x1"],
  ]);
});

function singleYears(from: number, to: number): [number, number][] {
  return Array.from({ length: to - from + 1 }, (_, index) => [from + index, from + index]);
}

function firstRowCountOf(placedCars: PlacedCar[]): number {
  return firstRowCount(placedCars, yearsRows(placedCars));
}

test("starts with the years that every car has", () => {
  const newModel = placed(0, singleYears(2015, 2021));
  const oldModel = placed(1, singleYears(1982, 2021));

  expect(firstRowCountOf([newModel, oldModel])).toBe(7);
});

test("starts with ten years when the cars share more or none", () => {
  const longSold = placed(0, singleYears(1982, 2021));
  const older = placed(0, singleYears(1998, 2004));
  const newer = placed(1, singleYears(2012, 2018));

  expect(firstRowCountOf([longSold])).toBe(10);
  expect(firstRowCountOf([older, newer])).toBe(10);
});
