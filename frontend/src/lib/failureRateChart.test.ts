import { expect, test } from "vitest";
import type { RegistrationYearFailureRate } from "@/lib/api/models";
import { chartPoints, percentTicks, ticksUpTo } from "./failureRateChart";
import { yearSpans } from "./registrationYears";

const twentyOhFour: RegistrationYearFailureRate = {
  fromYear: 2004,
  toYear: 2004,
  vehicles: 3751,
  failedVehicles: 1050,
  failureRate: 0.28,
  lower: 0.2658,
  upper: 0.2946,
  averageFailureRate: 0.266,
  comparison: "ABOUT_AVERAGE",
};

const twentyOhFive: RegistrationYearFailureRate = {
  fromYear: 2005,
  toYear: 2005,
  vehicles: 3302,
  failedVehicles: 763,
  failureRate: 0.2311,
  lower: 0.217,
  upper: 0.2458,
  averageFailureRate: 0.2517,
  comparison: "BETTER",
};

const sixToEight: RegistrationYearFailureRate = {
  fromYear: 2006,
  toYear: 2008,
  vehicles: 4263,
  failedVehicles: 673,
  failureRate: 0.1579,
  lower: 0.1472,
  upper: 0.1691,
  averageFailureRate: 0.202,
  comparison: "BETTER",
};

test("makes one point per year, also for the years that are joined", () => {
  const spans = yearSpans([twentyOhFive, sixToEight]);

  const points = chartPoints(spans);

  const years = points.map((point) => point.year);
  expect(years).toEqual([2005, 2006, 2007, 2008]);
});

test("gives every joined year the rate, the interval and the average of its group", () => {
  const spans = yearSpans([sixToEight]);

  const points = chartPoints(spans);

  const lastPoint = points[2];
  expect(lastPoint.failureRate).toBe(0.1579);
  expect(lastPoint.confidenceInterval).toEqual([0.1472, 0.1691]);
  expect(lastPoint.averageFailureRate).toBe(0.202);
});

test("writes the tooltip texts of a point", () => {
  const spans = yearSpans([sixToEight]);

  const [point] = chartPoints(spans);

  expect(point.tooltip).toEqual({
    years: "First registered 2006–2008",
    failureRate: "15.8%",
    confidenceInterval: "95% confidence interval: 14.7%–16.9%",
    averageFailureRate: "20.2%",
    vehicles: "4,263 inspection results",
    comparison: "Better than average",
    announcement:
      "First registered 2006–2008: 15.8% failed, 95% confidence interval: 14.7%–16.9%. Average car: 20.2%. 4,263 inspection results. Better than average.",
  });
});

test("ends the percent axis above the highest upper bound", () => {
  const ticks = percentTicks([twentyOhFour, sixToEight]);

  expect(ticks).toEqual([0, 0.1, 0.2, 0.3]);
});

test("ends the percent axis above the average car when it is the highest", () => {
  const ticks = percentTicks([{ ...sixToEight, averageFailureRate: 0.33 }]);

  expect(ticks).toEqual([0, 0.1, 0.2, 0.3, 0.4]);
});

test("steps the percent axis by 5 points when no value is above 20%", () => {
  const ticks = ticksUpTo(0.1863);

  expect(ticks).toEqual([0, 0.05, 0.1, 0.15, 0.2]);
});
