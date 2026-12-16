import { expect, test } from "vitest";
import type { AgeBandFailureRate } from "@/lib/api/models";
import { chartPoints, endLabelsFit, nameFitsEndLabel, percentTicks } from "./failureRateChart";

const fourToFive: AgeBandFailureRate = {
  ageBand: "4-5",
  vehicles: 2330,
  failedVehicles: 21,
  failureRate: 0.009,
  lower: 0.0059,
  upper: 0.0137,
  averageFailureRate: 0.0302,
  comparison: "BETTER",
};

const sixteenPlus: AgeBandFailureRate = {
  ageBand: "16+",
  vehicles: 2379,
  failedVehicles: 530,
  failureRate: 0.2228,
  lower: 0.2066,
  upper: 0.2398,
  averageFailureRate: 0.2539,
  comparison: "BETTER",
};

test("makes one point per age band in API order", () => {
  const ageBands = [sixteenPlus, fourToFive];

  const points = chartPoints(ageBands);

  const pointAgeBands = points.map((point) => point.ageBand);
  expect(pointAgeBands).toEqual(["16+", "4-5"]);
});

test("gives a point the rate, the interval and the average of its age band", () => {
  const ageBands = [fourToFive];

  const [point] = chartPoints(ageBands);

  expect(point.failureRate).toBe(0.009);
  expect(point.confidenceInterval).toEqual([0.0059, 0.0137]);
  expect(point.averageFailureRate).toBe(0.0302);
});

test("writes the tooltip texts of a point", () => {
  const ageBands = [fourToFive];

  const [point] = chartPoints(ageBands);

  expect(point.tooltip).toEqual({
    age: "4-5 years old",
    failureRate: "0.9%",
    confidenceInterval: "95% confidence interval: 0.6%–1.4%",
    averageFailureRate: "3.0%",
    vehicles: "2,330 inspection results",
    comparison: "Better than average",
    announcement:
      "4-5 years old: 0.9% failed, 95% confidence interval: 0.6%–1.4%. Average car: 3.0%. 2,330 inspection results. Better than average.",
  });
});

test("steps the percent axis by 10 points when a value is above 20%", () => {
  const ageBands = [fourToFive, sixteenPlus];

  const ticks = percentTicks(ageBands);

  expect(ticks).toEqual([0, 0.1, 0.2, 0.3]);
});

test("steps the percent axis by 5 points when no value is above 20%", () => {
  const ageBands = [fourToFive];

  const ticks = percentTicks(ageBands);

  expect(ticks).toEqual([0, 0.05]);
});

test("ends the percent axis above the highest upper bound", () => {
  const wideInterval: AgeBandFailureRate = {
    ageBand: "14-15",
    vehicles: 120,
    failedVehicles: 14,
    failureRate: 0.1167,
    lower: 0.0707,
    upper: 0.1863,
    averageFailureRate: 0.1715,
    comparison: "ABOUT_AVERAGE",
  };
  const ageBands = [wideInterval];

  const ticks = percentTicks(ageBands);

  expect(ticks).toEqual([0, 0.05, 0.1, 0.15, 0.2]);
});

test("shows the end labels when the lines end at least 16 pixels apart", () => {
  const fit = endLabelsFit(100, 116);

  expect(fit).toBe(true);
});

test("hides the end labels when the lines end closer than 16 pixels", () => {
  const fit = endLabelsFit(116, 101);

  expect(fit).toBe(false);
});

test("fits a short model name into the end label space", () => {
  const fits = nameFitsEndLabel("TOYOTA RAV4");

  expect(fits).toBe(true);
});

test("does not fit a long model name into the end label space", () => {
  const fits = nameFitsEndLabel("MERCEDES-BENZ E 220 CDI");

  expect(fits).toBe(false);
});
