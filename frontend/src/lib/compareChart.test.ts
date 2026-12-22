import { expect, test } from "vitest";
import type { PlacedCar } from "./compare";
import {
  axisEnds,
  clearOfLines,
  compareAnnouncement,
  compareRows,
  compareTicks,
  endLabelText,
  nearestLine,
  shortened,
  spreadApart,
} from "./compareChart";
import { yearSpans, type YearSpan } from "./registrationYears";

function span(fromYear: number, toYear: number, failureRate: number): YearSpan {
  const rate = {
    fromYear,
    toYear,
    vehicles: 500,
    failedVehicles: 50,
    failureRate,
    lower: 0.01,
    upper: 0.4,
    averageFailureRate: 0.1,
    comparison: "ABOUT_AVERAGE" as const,
  };
  return yearSpans([rate], [])[0];
}

function placed(slot: number, spans: YearSpan[]): PlacedCar {
  const car = { key: "mazda/6", make: "Mazda", model: "6", spans, faultGroups: [] };
  return { slot, car };
}

test("has a row for every year between the oldest and the newest car", () => {
  const rows = compareRows([placed(1, [span(2005, 2005, 0.08)]), placed(0, [span(2007, 2008, 0.2)])]);

  const newer = { failureRate: 0.2, confidenceInterval: [0.01, 0.4], averageFailureRate: 0.1 };
  const older = { ...newer, failureRate: 0.08 };
  expect(rows).toEqual([
    { year: 2005, cars: [undefined, older, undefined, undefined, undefined] },
    { year: 2006, cars: [undefined, undefined, undefined, undefined, undefined] },
    { year: 2007, cars: [newer, undefined, undefined, undefined, undefined] },
    { year: 2008, cars: [newer, undefined, undefined, undefined, undefined] },
  ]);
});

test("has no rows without cars", () => {
  expect(compareRows([])).toEqual([]);
});

test("starts the axis with the open end when another car starts in the same year", () => {
  const exact = span(1981, 1981, 0.2);
  const openEnded = span(1960, 1983, 0.2);

  const [oldest] = axisEnds([placed(0, [exact]), placed(1, [openEnded])]);

  expect(oldest.label).toBe("1983 and older");
});

test("ends the scale above the widest interval", () => {
  expect(compareTicks([placed(0, [span(2005, 2005, 0.31)])])).toEqual([0, 0.1, 0.2, 0.3, 0.4]);
});

test("moves a label off the line of another car", () => {
  const label = { x: 200, y: 100, width: 60 };
  const line = [{ x: 210, y: 95 }, { x: 250, y: 105 }];

  expect(clearOfLines(label, line).y).toBe(82);
});

test("keeps a label where no other line runs", () => {
  const label = { x: 200, y: 100, width: 60 };

  expect(clearOfLines(label, [{ x: 100, y: 100 }]).y).toBe(100);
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

test("announces every car of the active year", () => {
  const focus = placed(1, [span(2010, 2010, 0.2)]);
  const cars = [placed(0, [span(2006, 2008, 0.08)]), focus];

  expect(compareAnnouncement(cars, "2007")).toBe(
    "First registered 2007. Mazda 6, 2006–2008: 8.0% failed, 95% interval 1.0–40.0%, average car 10.0%.",
  );
});

test("announces nothing in a year without results or without an active year", () => {
  const cars = [placed(0, [span(2006, 2006, 0.08)])];

  expect(compareAnnouncement(cars, "2009")).toBe("");
  expect(compareAnnouncement(cars, undefined)).toBe("");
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
