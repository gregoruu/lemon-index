import { expect, test } from "vitest";
import type { ModelFailureRates, ModelSummary } from "@/lib/api/models";
import {
  carKey,
  carName,
  chosenCars,
  compareHref,
  examplesAmong,
  intervalText,
  placeCars,
  shortName,
  slotsOf,
  toCar,
  toCompareModel,
  type Car,
  type CompareModel,
} from "./compare";

function model(make: string, name: string, makeSlug: string, modelSlug: string): CompareModel {
  return {
    make,
    model: name,
    makeSlug,
    modelSlug,
    inspectionResults: 1000,
    ageBands: [],
    ageBandNames: [],
    generations: [],
  };
}

const fiveSeries = model("BMW", "5 Series", "bmw", "5-series");
const passat = model("Volkswagen", "Passat", "volkswagen", "passat");
const avensis = model("Toyota", "Avensis", "toyota", "avensis");
const superb = model("Škoda", "Superb", "skoda", "superb");
const models = [passat, fiveSeries, avensis, superb];

function car(key: string): Car {
  return { key, make: "Make", model: "Model", ageBands: [], faultGroups: [] };
}

test("reads the cars in the order of the address", () => {
  const chosen = chosenCars("bmw/5-series,volkswagen/passat", models);

  expect(chosen).toEqual([{ model: fiveSeries }, { model: passat }]);
});

test("reads no cars without an address value", () => {
  const chosen = chosenCars(undefined, models);

  expect(chosen).toEqual([]);
});

test("drops unknown and malformed cars", () => {
  const chosen = chosenCars("bmw/nope,<x>,,bmw,toyota/avensis/t25,toyota/avensis", models);

  expect(chosen).toEqual([{ model: avensis }]);
});

test("drops repeated cars", () => {
  const chosen = chosenCars("bmw/5-series,BMW/5-Series, bmw/5-series", models);

  expect(chosen).toEqual([{ model: fiveSeries }]);
});

test("keeps the first five cars", () => {
  const chosen = chosenCars(
    "bmw/5-series,volkswagen/passat,toyota/avensis,skoda/superb,audi/a4,volvo/v70",
    [...models, model("Audi", "A4", "audi", "a4"), model("Volvo", "V70", "volvo", "v70")],
  );

  const names = chosen.map((choice) => choice.model.model);
  expect(names).toEqual(["5 Series", "Passat", "Avensis", "Superb", "A4"]);
});

test("reads a repeated address parameter", () => {
  const chosen = chosenCars(["bmw/5-series", "volkswagen/passat"], models);

  expect(chosen).toEqual([{ model: fiveSeries }, { model: passat }]);
});

test("puts the chosen cars into the address", () => {
  const href = compareHref(["bmw/5-series", "volkswagen/passat"]);

  expect(href).toBe("/compare?cars=bmw/5-series,volkswagen/passat");
});

test("leaves the address clean without cars", () => {
  expect(compareHref([])).toBe("/compare");
});

test("fills the slots from the first one", () => {
  expect(slotsOf(["bmw/5-series"])).toEqual(["bmw/5-series", null, null, null, null]);
});

test("keeps the slot of a car after an empty slot", () => {
  const golf = car("volkswagen/golf");
  const placedCars = placeCars([null, "volkswagen/golf", null], [], [golf]);

  expect(placedCars).toEqual([{ slot: 1, car: golf }]);
});

test("leaves out a car whose numbers are still loading", () => {
  const placedCars = placeCars(["volkswagen/golf", null, null], [], []);

  expect(placedCars).toEqual([]);
});

test("adds the make to a model name of at most three characters", () => {
  expect(shortName({ make: "Mazda", model: "6" })).toBe("Mazda 6");
});

test("uses a longer model name without the make", () => {
  expect(shortName({ make: "BMW", model: "5 Series" })).toBe("5 Series");
});

test("keeps the age band names of a model and rounds its rates", () => {
  const summary: ModelSummary = {
    make: "Saab",
    model: "9-3",
    makeSlug: "saab",
    modelSlug: "9-3",
    inspectionResults: 500,
    ageBands: [{ ageBand: "16+", failureRate: 0.21164, averageFailureRate: 0.25387 }],
    generations: [],
  };

  const compareModel = toCompareModel(summary);

  expect(compareModel.ageBandNames).toEqual(["16+"]);
  expect(compareModel.ageBands).toEqual([{ failureRate: 0.212, averageFailureRate: 0.254 }]);
});

test("gives a car only the rounded numbers of the page", () => {
  const failureRates: ModelFailureRates = {
    make: "Saab",
    model: "9-3",
    years: [2024, 2025],
    generations: [],
    registrationYears: [],
    ageBands: [
      {
        ageBand: "16+",
        vehicles: 3539,
        failedVehicles: 749,
        failureRate: 0.211641,
        lower: 0.1985,
        upper: 0.225408,
        averageFailureRate: 0.253873,
        comparison: "BETTER",
      },
    ],
    faultGroups: [
      {
        code: "1",
        vehiclesWithFault: 291,
        vehicles: 3539,
        share: 0.078479,
        averageShare: 0.091312,
        lower: 0.0697,
        upper: 0.088,
        subgroups: [],
      },
    ],
  };

  const saab = toCar("saab/9-3", failureRates);

  expect(saab).toEqual({
    key: "saab/9-3",
    make: "Saab",
    model: "9-3",
    ageBands: [
      {
        ageBand: "16+",
        vehicles: 3539,
        failureRate: 0.212,
        lower: 0.199,
        upper: 0.225,
        averageFailureRate: 0.254,
      },
    ],
    faultGroups: [{ code: "1", share: 0.078, averageShare: 0.091 }],
  });
});

test("writes the interval with one percent sign", () => {
  const ageBand = {
    ageBand: "16+",
    vehicles: 100,
    failureRate: 0.2,
    lower: 0.133,
    upper: 0.289,
    averageFailureRate: 0.25,
  };

  expect(intervalText(ageBand)).toBe("13.3–28.9%");
});

test("offers only the examples whose cars are all known", () => {
  const examples = examplesAmong(models);

  expect(examples).toEqual([[passat, superb, avensis]]);
});

const e46 = { code: "E46", slug: "e46", fromYear: 1998, toYear: 2004 };
const e90 = { code: "E90", slug: "e90", fromYear: 2005, toYear: 2011 };
const threeSeries = {
  ...model("BMW", "3 Series", "bmw", "3-series"),
  generations: [e46, e90],
};

test("reads a model and its generations from the address", () => {
  const chosen = chosenCars("bmw/3-series,bmw/3-series/e90,BMW/3-Series/E46", [threeSeries]);

  expect(chosen).toEqual([
    { model: threeSeries },
    { model: threeSeries, generation: e90 },
    { model: threeSeries, generation: e46 },
  ]);
});

test("drops unknown generations and repeated ones", () => {
  const cars = "bmw/3-series/e99,bmw/3-series/e90/x,bmw/3-series/e90,bmw/3-series/e90";
  const chosen = chosenCars(cars, [threeSeries]);

  expect(chosen).toEqual([{ model: threeSeries, generation: e90 }]);
});

test("adds the generation to the key of a car", () => {
  expect(carKey(threeSeries)).toBe("bmw/3-series");
  expect(carKey(threeSeries, e90)).toBe("bmw/3-series/e90");
});

test("names a car with its generation", () => {
  const name = carName({ make: "BMW", model: "3 Series", generationCode: "E90" });

  expect(name).toBe("BMW 3 Series E90");
});

test("keeps the previous car of a slot until the switched one has numbers", () => {
  const allYears = car("bmw/3-series");
  const slots = ["bmw/3-series/e90", null];
  const placedCars = placeCars(slots, [allYears, undefined], []);

  expect(placedCars).toEqual([{ slot: 0, car: allYears }]);
});

test("shows nothing in a cleared slot", () => {
  const placedCars = placeCars([null], [car("bmw/3-series")], [car("bmw/3-series")]);

  expect(placedCars).toEqual([]);
});

test("gives a car the code of its generation", () => {
  const failureRates: ModelFailureRates = {
    make: "BMW",
    model: "3 Series",
    years: [2024, 2025],
    generations: [],
    generation: { ...e90, source: "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)" },
    ageBands: [],
    registrationYears: [],
  };

  const threeSeriesE90 = toCar("bmw/3-series/e90", failureRates);

  expect(threeSeriesE90.generationCode).toBe("E90");
  expect(threeSeriesE90.faultGroups).toEqual([]);
});

test("does not repeat the numbers of a car that is chosen again in another slot", () => {
  const allYears = car("bmw/3-series");
  const slots = ["bmw/3-series/e90", "bmw/3-series"];
  const placedCars = placeCars(slots, [allYears, undefined], [allYears]);

  expect(placedCars).toEqual([{ slot: 1, car: allYears }]);
});
