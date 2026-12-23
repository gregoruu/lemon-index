import type { CarFaultGroup, PlacedCar } from "@/lib/compare/compare";

export type ComparedCar = PlacedCar & {
  faultGroup: CarFaultGroup | undefined;
};

export type ComparedFaultGroup = {
  code: string;
  cars: ComparedCar[];
};

export function comparedFaultGroups(placedCars: PlacedCar[]): ComparedFaultGroup[] {
  const codes = faultGroupCodes(placedCars);
  return codes.map((code) => {
    const cars = placedCars.map(({ slot, car }) => {
      const faultGroup = car.faultGroups.find((candidate) => candidate.code === code);
      return { slot, car, faultGroup };
    });
    return { code, cars };
  });
}

function faultGroupCodes(placedCars: PlacedCar[]): string[] {
  const codes = placedCars.flatMap(({ car }) => car.faultGroups.map((faultGroup) => faultGroup.code));
  const uniqueCodes = [...new Set(codes)];
  return uniqueCodes.sort();
}
