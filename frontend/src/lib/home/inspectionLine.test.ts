import { expect, test } from "vitest";
import type { ModelFailureRates, RegistrationYearFailureRate } from "@/lib/api/models";
import { toLineCar, type LinePick } from "./inspectionLine";

const pick: LinePick = {
  makeSlug: "audi",
  modelSlug: "a4",
  year: 2010,
  body: "sedan",
  color: "#3b4252",
};

function years(fromYear: number, toYear: number, failureRate: number): RegistrationYearFailureRate {
  return {
    fromYear,
    toYear,
    vehicles: 1000,
    failedVehicles: 100,
    failureRate,
    lower: 0.08,
    upper: 0.12,
    averageFailureRate: 0.169,
    comparison: "BETTER",
  };
}

function audi(registrationYears: RegistrationYearFailureRate[]): ModelFailureRates {
  return {
    make: "Audi",
    model: "A4",
    years: [2023, 2024, 2025],
    generations: [],
    ageBands: [],
    registrationYears,
  };
}

test("takes the numbers of the picked registration year", () => {
  const car = toLineCar(pick, audi([years(2009, 2009, 0.2), years(2010, 2010, 0.106)]));

  expect(car).toEqual({
    href: "/models/audi/a4",
    name: "Audi A4",
    years: "2010",
    body: "sedan",
    color: "#3b4252",
    failureRate: 0.106,
    averageFailureRate: 0.169,
  });
});

test("names all years when the picked one is joined with others", () => {
  const car = toLineCar(pick, audi([years(2009, 2011, 0.15)]));

  expect(car?.years).toBe("2009–2011");
});

test("leaves the car out when its year has no results", () => {
  expect(toLineCar(pick, audi([years(2005, 2005, 0.2)]))).toBeUndefined();
});
