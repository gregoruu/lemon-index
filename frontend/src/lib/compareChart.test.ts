import { expect, test } from "vitest";
import type { CarAgeBand, CompareModel, PlacedCar } from "./compare";
import {
  compareAnnouncement,
  compareRows,
  compareTicks,
  loneAgeBands,
  modelLine,
  shortened,
  spreadApart,
} from "./compareChart";

function ageBand(name: string, failureRate: number, upper: number): CarAgeBand {
  return {
    ageBand: name,
    vehicles: 500,
    failureRate,
    lower: 0.01,
    upper,
    averageFailureRate: 0.1,
  };
}

function placed(slot: number, ageBands: CarAgeBand[]): PlacedCar {
  const car = { key: "mazda/6", make: "Mazda", model: "6", ageBands, faultGroups: [] };
  return { slot, car };
}

const mazda: CompareModel = {
  make: "Mazda",
  model: "6",
  makeSlug: "mazda",
  modelSlug: "6",
  inspectionResults: 1000,
  ageBands: [
    { failureRate: 0.02, averageFailureRate: 0.03 },
    { failureRate: 0.31, averageFailureRate: 0.27 },
  ],
  ageBandNames: ["4-5", "16+"],
};

test("has a row for every age band with each car in its own slot", () => {
  const rows = compareRows([placed(1, [ageBand("8-9", 0.08, 0.1)])]);

  const names = rows.map((row) => row.ageBand);
  expect(names).toEqual(["4-5", "6-7", "8-9", "10-11", "12-13", "14-15", "16+"]);
  expect(rows[0].cars).toEqual([undefined, undefined, undefined]);
  expect(rows[2].cars).toEqual([
    undefined,
    { failureRate: 0.08, confidenceInterval: [0.01, 0.1], averageFailureRate: 0.1 },
    undefined,
  ]);
});

test("leaves a gap in the line of a model at a missing age", () => {
  expect(modelLine(mazda)).toEqual([0.02, null, null, null, null, null, 0.31]);
});

test("ends the scale above the highest model", () => {
  expect(compareTicks([mazda], [])).toEqual([0, 0.1, 0.2, 0.3, 0.4]);
});

test("ends the scale above the widest interval of the chosen cars", () => {
  const ticks = compareTicks([mazda], [placed(0, [ageBand("16+", 0.31, 0.44)])]);

  expect(ticks).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5]);
});

test("finds the age bands without a neighbour", () => {
  const ageBands = [
    ageBand("4-5", 0.02, 0.03),
    ageBand("6-7", 0.04, 0.05),
    ageBand("16+", 0.3, 0.32),
  ];
  const rows = compareRows([placed(0, ageBands)]);

  const lone = loneAgeBands(rows, 0);

  const names = lone.map((row) => row.ageBand);
  expect(names).toEqual(["16+"]);
});

test("moves overlapping labels apart evenly", () => {
  expect(spreadApart([100, 100], 15)).toEqual([92.5, 107.5]);
});

test("keeps labels that are already apart", () => {
  expect(spreadApart([200, 100], 15)).toEqual([200, 100]);
});

test("shortens a long label", () => {
  expect(shortened("Range Rover Evoque", 9)).toBe("Range Ro…");
});

test("keeps a label that fits", () => {
  expect(shortened("Passat", 9)).toBe("Passat");
});

test("announces every car at the active age", () => {
  const announcement = compareAnnouncement([placed(0, [ageBand("8-9", 0.08, 0.1)])], "8-9");

  expect(announcement).toBe(
    "8-9 years old. Mazda 6: 8.0% failed, 95% interval 1.0–10.0%, average car 10.0%.",
  );
});

test("announces a missing age band", () => {
  const announcement = compareAnnouncement([placed(0, [])], "4-5");

  expect(announcement).toBe("4-5 years old. Mazda 6: fewer than 100 inspection results.");
});

test("announces nothing without an active age", () => {
  const announcement = compareAnnouncement([placed(0, [])], undefined);

  expect(announcement).toBe("");
});
