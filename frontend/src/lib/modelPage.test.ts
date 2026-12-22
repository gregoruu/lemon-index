import { expect, test } from "vitest";
import type { AgeBandFailureRate, Generation, ModelFailureRates } from "@/lib/api/models";
import {
  firstRegistered,
  generationPath,
  generationYears,
  inspectionResults,
  inspectionYears,
  modelPath,
  otherPageGenerations,
  pageName,
} from "./modelPage";

const e90: Generation = {
  code: "E90",
  slug: "e90",
  fromYear: 2005,
  toYear: 2011,
  source: "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)",
};

const g20: Generation = {
  code: "G20",
  slug: "g20",
  fromYear: 2019,
  source: "https://en.wikipedia.org/wiki/BMW_3_Series_(G20)",
};

function ageBand(ageBandLabel: string, vehicles: number): AgeBandFailureRate {
  return {
    ageBand: ageBandLabel,
    vehicles,
    failedVehicles: 10,
    failureRate: 0.1,
    lower: 0.08,
    upper: 0.12,
    averageFailureRate: 0.1,
    comparison: "ABOUT_AVERAGE",
  };
}

test("names the model by its make and model", () => {
  const threeSeries: ModelFailureRates = {
    make: "BMW",
    model: "3 SERIES",
    years: [2024, 2025],
    registrationYears: [],
    ageBands: [],
    generations: [e90, g20],
  };

  const name = pageName(threeSeries);

  expect(name).toBe("BMW 3 SERIES");
});

test("adds the generation code to the name of a generation", () => {
  const threeSeriesE90: ModelFailureRates = {
    make: "BMW",
    model: "3 SERIES",
    years: [2024, 2025],
    registrationYears: [],
    ageBands: [],
    generations: [e90, g20],
    generation: e90,
  };

  const name = pageName(threeSeriesE90);

  expect(name).toBe("BMW 3 SERIES E90");
});

test("adds up the inspection results of every age band", () => {
  const ageBands = [ageBand("8-9", 640), ageBand("10-11", 1360)];

  const results = inspectionResults(ageBands);

  expect(results).toBe(2000);
});

test("gives the first and the last inspection year", () => {
  const years = inspectionYears([2019, 2020, 2021, 2022, 2023, 2024, 2025]);

  expect(years).toBe("2019–2025");
});

test("gives a single inspection year on its own", () => {
  const years = inspectionYears([2025]);

  expect(years).toBe("2025");
});

test("says all years are first registered on the model page", () => {
  const registered = firstRegistered(undefined);

  expect(registered).toBe("all years");
});

test("gives the first registration years of a generation", () => {
  const registered = firstRegistered(e90);

  expect(registered).toBe("2005–2011");
});

test("gives the start year of the newest generation", () => {
  const registered = firstRegistered(g20);

  expect(registered).toBe("from 2019");
});

test("gives the years of a generation for its tab", () => {
  const years = generationYears(e90);

  expect(years).toBe("2005–2011");
});

test("leaves the end open in the tab of the newest generation", () => {
  const years = generationYears(g20);

  expect(years).toBe("2019–");
});

test("gives the address of the model page", () => {
  const path = modelPath("bmw", "3-series");

  expect(path).toBe("/models/bmw/3-series");
});

test("gives the address of a generation page", () => {
  const path = generationPath("bmw", "3-series", "e90");

  expect(path).toBe("/models/bmw/3-series/e90");
});

test("gives every generation as another page of the model page", () => {
  const threeSeries: ModelFailureRates = {
    make: "BMW",
    model: "3 SERIES",
    years: [2024, 2025],
    registrationYears: [],
    ageBands: [],
    generations: [e90, g20],
  };

  const others = otherPageGenerations(threeSeries);

  expect(others).toEqual([e90, g20]);
});

test("gives the model page and the other generations as other pages of a generation", () => {
  const threeSeriesE90: ModelFailureRates = {
    make: "BMW",
    model: "3 SERIES",
    years: [2024, 2025],
    registrationYears: [],
    ageBands: [],
    generations: [e90, g20],
    generation: e90,
  };

  const others = otherPageGenerations(threeSeriesE90);

  expect(others).toEqual([undefined, g20]);
});

test("gives no other pages for a model without generations", () => {
  const niva: ModelFailureRates = {
    make: "LADA",
    model: "NIVA",
    years: [2024, 2025],
    registrationYears: [],
    ageBands: [],
    generations: [],
  };

  const others = otherPageGenerations(niva);

  expect(others).toEqual([]);
});
