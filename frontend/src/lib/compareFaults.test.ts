import { expect, test } from "vitest";
import type { CarFaultGroup, PlacedCar } from "./compare";
import { comparedFaultGroups } from "./compareFaults";

const brakes: CarFaultGroup = { code: "1", share: 0.076, averageShare: 0.079 };
const emissions: CarFaultGroup = { code: "8", share: 0.046, averageShare: 0.053 };

function placed(slot: number, faultGroups: CarFaultGroup[]): PlacedCar {
  const car = { key: `make/${slot}`, make: "Make", model: "Model", ageBands: [], faultGroups };
  return { slot, car };
}

test("puts the cars side by side in each fault group, in the official order", () => {
  const first = placed(0, [emissions, brakes]);
  const second = placed(2, [brakes, emissions]);

  const groups = comparedFaultGroups([first, second]);

  expect(groups).toEqual([
    {
      code: "1",
      cars: [
        { ...first, faultGroup: brakes },
        { ...second, faultGroup: brakes },
      ],
    },
    {
      code: "8",
      cars: [
        { ...first, faultGroup: emissions },
        { ...second, faultGroup: emissions },
      ],
    },
  ]);
});

test("keeps a car without the fault group", () => {
  const first = placed(0, [brakes]);
  const second = placed(1, []);

  const groups = comparedFaultGroups([first, second]);

  expect(groups).toEqual([
    {
      code: "1",
      cars: [
        { ...first, faultGroup: brakes },
        { ...second, faultGroup: undefined },
      ],
    },
  ]);
});
