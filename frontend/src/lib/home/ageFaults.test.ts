import { expect, test } from "vitest";
import { faultsAtAge, highestFaultShare } from "./ageFaults";

const brakes = (share: number) => ({ code: "1", share });
const emissions = (share: number) => ({ code: "8", share });
const ages = [
  { age: 4, vehicles: 500, failureRate: 0.03, faultGroups: [brakes(0.02)] },
  { age: 30, vehicles: 500, failureRate: 0.3, faultGroups: [brakes(0.1), emissions(0.12)] },
];

test("ranks the faults of each age and keeps their order in the list", () => {
  expect(faultsAtAge(ages, 0)).toEqual([
    { code: "1", share: 0.02, rank: 0 },
    { code: "8", share: 0, rank: 1 },
  ]);
  expect(faultsAtAge(ages, 1)).toEqual([
    { code: "1", share: 0.1, rank: 1 },
    { code: "8", share: 0.12, rank: 0 },
  ]);
});

test("finds the highest share of all ages", () => {
  expect(highestFaultShare(ages)).toBe(0.12);
});
