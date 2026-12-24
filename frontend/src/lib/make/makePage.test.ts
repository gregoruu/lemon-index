import { expect, test } from "vitest";
import type { MakeModel, OverallComparison } from "@/lib/api/models";
import {
  intervalWidth,
  makeInspectionResults,
  makeModelRows,
  ratioDescription,
  ratioPosition,
  ratioScale,
} from "./makePage";

const overall: OverallComparison = {
  failedVehicles: 30,
  expectedFailedVehicles: 40,
  ratio: 0.75,
  lower: 0.51,
  upper: 1.07,
  comparison: "ABOUT_AVERAGE",
};

const corolla: MakeModel = {
  model: "Corolla",
  modelSlug: "corolla",
  inspectionResults: 400,
  overall,
  ageBands: [],
};

const aygo: MakeModel = {
  model: "Aygo",
  modelSlug: "aygo",
  inspectionResults: 100,
  ageBands: [],
};

function modelWithRatio(ratio: number): MakeModel {
  return { ...corolla, overall: { ...overall, ratio } };
}

test("gives the failure rate of a model and of the average car of the same age", () => {
  const rows = makeModelRows({ make: "Toyota", makeSlug: "toyota", models: [corolla] });

  expect(rows).toEqual([
    {
      model: "Corolla",
      href: "/models/toyota/corolla",
      inspectionResults: 400,
      failureRate: 0.075,
      averageFailureRate: 0.1,
      overall,
    },
  ]);
});

test("gives zero rates when no failures were expected", () => {
  const rows = makeModelRows({ make: "Toyota", makeSlug: "toyota", models: [aygo] });

  expect(rows[0].failureRate).toBe(0);
  expect(rows[0].averageFailureRate).toBe(0);
  expect(rows[0].overall).toBeUndefined();
});

test("keeps the order of the API", () => {
  const rows = makeModelRows({ make: "Toyota", makeSlug: "toyota", models: [corolla, aygo] });

  const names = rows.map((row) => row.model);
  expect(names).toEqual(["Corolla", "Aygo"]);
});

test("adds up the inspection results of the make", () => {
  const results = makeInspectionResults([corolla, aygo]);

  expect(results).toBe(500);
});

test("ends the scale at one and a half times the average car or later", () => {
  const scale = ratioScale([modelWithRatio(0.75)]);

  expect(scale).toEqual({ end: 1.5, ticks: [0, 0.5, 1, 1.5] });
});

test("leaves room after the highest ratio", () => {
  const scale = ratioScale([modelWithRatio(0.75), modelWithRatio(1.45)]);

  expect(scale).toEqual({ end: 2, ticks: [0, 0.5, 1, 1.5, 2] });
});

test("uses whole steps on a long scale", () => {
  const scale = ratioScale([modelWithRatio(3.17)]);

  expect(scale).toEqual({ end: 3.5, ticks: [0, 1, 2, 3] });
});

test("gives a scale when no model has an overall comparison", () => {
  const scale = ratioScale([aygo]);

  expect(scale).toEqual({ end: 1.5, ticks: [0, 0.5, 1, 1.5] });
});

test("places a ratio on the scale", () => {
  const position = ratioPosition(0.5, { end: 2, ticks: [] });

  expect(position).toBe("25%");
});

test("gives the width of the interval", () => {
  const interval = { ...overall, lower: 0.5, upper: 1 };

  const width = intervalWidth(interval, { end: 2, ticks: [] });

  expect(width).toBe("25%");
});

test("ends an interval at the end of the scale", () => {
  const interval = { ...overall, lower: 1, upper: 3 };

  const width = intervalWidth(interval, { end: 2, ticks: [] });

  expect(width).toBe("50%");
});

test("describes the ratio with its interval", () => {
  const description = ratioDescription(overall);

  expect(description).toBe(
    "0.75 times the failures of the average car of the same age, 95% confidence interval 0.51 to 1.07",
  );
});
