import { expect, test } from "vitest";
import type { OverallComparison } from "@/lib/api/models";
import { overallDifference, overallInterval } from "./verdict";

const rav4: OverallComparison = {
  failedVehicles: 971,
  expectedFailedVehicles: 1250.15,
  ratio: 0.7767,
  lower: 0.7286,
  upper: 0.8271,
  comparison: "BETTER",
};

const focus: OverallComparison = {
  failedVehicles: 2866,
  expectedFailedVehicles: 2458.11,
  ratio: 1.1659,
  lower: 1.1236,
  upper: 1.2094,
  comparison: "WORSE",
};

const saabNineFive: OverallComparison = {
  failedVehicles: 306,
  expectedFailedVehicles: 294.63,
  ratio: 1.0386,
  lower: 0.9255,
  upper: 1.1617,
  comparison: "ABOUT_AVERAGE",
};

test("says how much less often a better model fails", () => {
  const difference = overallDifference(rav4);

  expect(difference).toBe("22% less often");
});

test("says how much more often a worse model fails", () => {
  const difference = overallDifference(focus);

  expect(difference).toBe("17% more often");
});

test("says about as often for an about average model whatever its ratio", () => {
  const difference = overallDifference(saabNineFive);

  expect(difference).toBe("about as often");
});

test("gives the interval of a better model as less, smaller number first", () => {
  const interval = overallInterval(rav4);

  expect(interval).toBe("17% to 27% less");
});

test("gives the interval of a worse model as more, smaller number first", () => {
  const interval = overallInterval(focus);

  expect(interval).toBe("12% to 21% more");
});

test("gives an interval around the average as less to more", () => {
  const interval = overallInterval(saabNineFive);

  expect(interval).toBe("7% less to 16% more");
});

function overallComparison(
  ratio: number,
  lower: number,
  upper: number,
  comparison: OverallComparison["comparison"],
): OverallComparison {
  return { failedVehicles: 5000, expectedFailedVehicles: 5000, ratio, lower, upper, comparison };
}

test("says less than 1% less often when a better model's difference rounds to 0%", () => {
  const nearlyAverage = overallComparison(0.996, 0.97, 0.999, "BETTER");

  const difference = overallDifference(nearlyAverage);

  expect(difference).toBe("less than 1% less often");
});

test("says less than 1% more often when a worse model's difference rounds to 0%", () => {
  const nearlyAverage = overallComparison(1.004, 1.002, 1.03, "WORSE");

  const difference = overallDifference(nearlyAverage);

  expect(difference).toBe("less than 1% more often");
});

test("says less than 1% for an upper bound of a better model that rounds to 0%", () => {
  const nearlyAverage = overallComparison(0.996, 0.97, 0.999, "BETTER");

  const interval = overallInterval(nearlyAverage);

  expect(interval).toBe("less than 1% to 3% less");
});

test("says less than 1% for a lower bound of a worse model that rounds to 0%", () => {
  const nearlyAverage = overallComparison(1.004, 1.002, 1.03, "WORSE");

  const interval = overallInterval(nearlyAverage);

  expect(interval).toBe("less than 1% to 3% more");
});

test("says less than 1% less for a lower bound just below the average", () => {
  const aroundAverage = overallComparison(1.05, 0.998, 1.16, "ABOUT_AVERAGE");

  const interval = overallInterval(aroundAverage);

  expect(interval).toBe("less than 1% less to 16% more");
});

test("says the same rate for a lower bound exactly at the average", () => {
  const aroundAverage = overallComparison(1.05, 1, 1.16, "ABOUT_AVERAGE");

  const interval = overallInterval(aroundAverage);

  expect(interval).toBe("the same rate to 16% more");
});

test("says the same rate for an upper bound exactly at the average", () => {
  const aroundAverage = overallComparison(0.96, 0.93, 1, "ABOUT_AVERAGE");

  const interval = overallInterval(aroundAverage);

  expect(interval).toBe("7% less to the same rate");
});
