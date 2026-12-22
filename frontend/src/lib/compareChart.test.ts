import { expect, test } from "vitest";
import type { CarAgeBand, CompareModel, PlacedCar } from "./compare";
import {
  compareAnnouncement,
  compareRows,
  compareTicks,
  endLabelText,
  loneAgeBands,
  modelLine,
  nearestLine,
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
  generations: [],
};

test("has a row for every age band with each car in its own slot", () => {
  const rows = compareRows([placed(1, [ageBand("8-9", 0.08, 0.1)])]);

  const names = rows.map((row) => row.ageBand);
  expect(names).toEqual(["4-5", "6-7", "8-9", "10-11", "12-13", "14-15", "16+"]);
  expect(rows[0].cars).toEqual([undefined, undefined, undefined, undefined, undefined]);
  expect(rows[2].cars).toEqual([
    undefined,
    { failureRate: 0.08, confidenceInterval: [0.01, 0.1], averageFailureRate: 0.1 },
    undefined,
    undefined,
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
  const label = { x: 200, y: 100, width: 60 };

  expect(spreadApart([label, label], 15)).toEqual([92.5, 107.5]);
});

test("keeps labels that are already apart", () => {
  const lower = { x: 200, y: 200, width: 60 };
  const upper = { x: 200, y: 100, width: 60 };

  expect(spreadApart([lower, upper], 15)).toEqual([200, 100]);
});

test("moves a label away from a long label of the age before", () => {
  const twelveToThirteen = { x: 180, y: 100, width: 70 };
  const fourteenToFifteen = { x: 202, y: 105, width: 70 };

  expect(spreadApart([twelveToThirteen, fourteenToFifteen], 15)).toEqual([95, 110]);
});

test("keeps labels at the same height when a short one ends before the next", () => {
  const twelveToThirteen = { x: 180, y: 100, width: 20 };
  const fourteenToFifteen = { x: 202, y: 105, width: 70 };

  expect(spreadApart([twelveToThirteen, fourteenToFifteen], 15)).toEqual([100, 105]);
});

test("picks the nearer of two close lines", () => {
  const passat = { slot: 0, points: [{ x: 100, y: 50 }, { x: 103, y: 50 }] };
  const avensis = { slot: 2, points: [{ x: 100, y: 60 }, { x: 103, y: 60 }] };

  expect(nearestLine([passat, avensis], { x: 102, y: 54 })).toBe(0);
  expect(nearestLine([passat, avensis], { x: 102, y: 56 })).toBe(2);
});

test("picks nothing without lines", () => {
  expect(nearestLine([], { x: 0, y: 0 })).toBeUndefined();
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

test("labels a generation with its model where it fits", () => {
  const e90 = { make: "BMW", model: "3 Series", generationCode: "E90" };

  expect(endLabelText(e90, [e90], 17)).toBe("3 Series E90");
});

test("labels a generation with its code where the model does not fit", () => {
  const e90 = { make: "BMW", model: "3 Series", generationCode: "E90" };

  expect(endLabelText(e90, [e90], 9)).toBe("E90");
});

test("shortens a long model but not the code of its generation", () => {
  const evoque = { make: "Land Rover", model: "Range Rover Evoque", generationCode: "L551" };

  expect(endLabelText(evoque, [evoque], 17)).toBe("Range Rover… L551");
});

test("labels a short model with its code instead of its make", () => {
  const audi = { make: "Audi", model: "A4", generationCode: "B8" };

  expect(endLabelText(audi, [audi], 9)).toBe("A4 B8");
});

test("drops the word gen from the label", () => {
  const xc60 = { make: "Volvo", model: "XC60", generationCode: "1st gen" };
  const xc90 = { make: "Volvo", model: "XC90", generationCode: "1st gen" };

  expect(endLabelText(xc60, [xc60, xc90], 9)).toBe("XC60 1st");
  expect(endLabelText(xc90, [xc60, xc90], 9)).toBe("XC90 1st");
});

test("keeps the models apart when two cars share a code", () => {
  const mondeo = { make: "Ford", model: "Mondeo", generationCode: "Mk4" };
  const fiesta = { make: "Ford", model: "Fiesta", generationCode: "Mk4" };

  expect(endLabelText(mondeo, [mondeo, fiesta], 9)).toBe("Mond… Mk4");
  expect(endLabelText(fiesta, [mondeo, fiesta], 9)).toBe("Fies… Mk4");
});

test("uses the bare code when only one car has it", () => {
  const mondeo = { make: "Ford", model: "Mondeo", generationCode: "Mk4" };
  const golf = { make: "Volkswagen", model: "Golf", generationCode: "Mk5" };

  expect(endLabelText(mondeo, [mondeo, golf], 9)).toBe("Mk4");
});
