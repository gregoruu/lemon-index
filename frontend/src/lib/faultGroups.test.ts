import { expect, test } from "vitest";
import type { FaultGroup } from "@/lib/api/models";
import {
  barPosition,
  barScaleMaximum,
  confidenceIntervalTitle,
  faultGroupName,
  faultSubgroupName,
} from "./faultGroups";

function faultGroup(code: string, share: number, averageShare: number): FaultGroup {
  return {
    code,
    vehiclesWithFault: 10,
    vehicles: 7248,
    share,
    averageShare,
    lower: share / 2,
    upper: share * 2,
    subgroups: [],
  };
}

test("scales the bars to a little more than the highest share or average", () => {
  const brakes = faultGroup("1", 0.059, 0.039);
  const steering = faultGroup("2", 0.047, 0.08);

  const maximum = barScaleMaximum([brakes, steering]);

  expect(maximum).toBeCloseTo(0.084);
});

test("places a value as a percent of the scale", () => {
  const position = barPosition(0.02, 0.08);

  expect(position).toBe("25%");
});

test("keeps a value inside the scale", () => {
  const position = barPosition(0.1, 0.08);

  expect(position).toBe("100%");
});

test("places every value at the start when the scale is empty", () => {
  const position = barPosition(0, 0);

  expect(position).toBe("0%");
});

test("names a group", () => {
  const name = faultGroupName("5");

  expect(name).toBe("Axles, wheels, tyres and suspension");
});

test("names a subgroup", () => {
  const name = faultSubgroupName("1.4");

  expect(name).toBe("Parking brake performance");
});

test("shows the code of a subgroup without a name", () => {
  const name = faultSubgroupName("4.99");

  expect(name).toBe("4.99");
});

test("shows the code of a group without a name", () => {
  const name = faultGroupName("9");

  expect(name).toBe("9");
});

test("gives the 95% confidence interval as the title", () => {
  const brakes: FaultGroup = {
    code: "1",
    vehiclesWithFault: 427,
    vehicles: 7248,
    share: 0.059,
    averageShare: 0.039,
    lower: 0.0534,
    upper: 0.0646,
    subgroups: [],
  };

  const title = confidenceIntervalTitle(brakes);

  expect(title).toBe("95% confidence interval: 5.3%–6.5%");
});
