import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import {
  getGenerationFailureRates,
  getMakeModels,
  getModelFailureRates,
  type MakeModels,
  type ModelFailureRates,
} from "./models";

const server = setupServer();

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

test("returns the age bands of a known model", async () => {
  const corolla: ModelFailureRates = {
    make: "TOYOTA",
    model: "COROLLA",
    years: [2024, 2025],
    generations: [],
    registrationYears: [],
    ageBands: [
      {
        ageBand: "8-9",
        vehicles: 640,
        failedVehicles: 96,
        failureRate: 0.15,
        lower: 0.12,
        upper: 0.18,
        averageFailureRate: 0.17,
        comparison: "ABOUT_AVERAGE",
      },
    ],
  };
  const knownModel = http.get(
    "http://localhost:8080/api/models/toyota/corolla",
    () => HttpResponse.json(corolla),
  );
  server.use(knownModel);

  const found = await getModelFailureRates("toyota", "corolla");

  expect(found).toEqual(corolla);
});

test("returns null for an unknown model", async () => {
  const unknownModel = http.get(
    "http://localhost:8080/api/models/toyota/unknown",
    () => new HttpResponse(null, { status: 404 }),
  );
  server.use(unknownModel);

  const found = await getModelFailureRates("toyota", "unknown");

  expect(found).toBeNull();
});

test("throws when the backend fails", async () => {
  const failingBackend = http.get(
    "http://localhost:8080/api/models/toyota/corolla",
    () => new HttpResponse(null, { status: 500 }),
  );
  server.use(failingBackend);

  const reading = getModelFailureRates("toyota", "corolla");

  await expect(reading).rejects.toThrow("500");
});

test("returns the age bands of a known generation", async () => {
  const e90 = {
    code: "E90",
    slug: "e90",
    fromYear: 2005,
    toYear: 2011,
    source: "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)",
  };
  const threeSeriesE90: ModelFailureRates = {
    make: "BMW",
    model: "3 SERIES",
    years: [2024, 2025],
    generations: [e90],
    generation: e90,
    registrationYears: [],
    ageBands: [],
  };
  const knownGeneration = http.get(
    "http://localhost:8080/api/models/bmw/3-series/e90",
    () => HttpResponse.json(threeSeriesE90),
  );
  server.use(knownGeneration);

  const found = await getGenerationFailureRates("bmw", "3-series", "e90");

  expect(found).toEqual(threeSeriesE90);
});

test("returns null for an unknown generation", async () => {
  const unknownGeneration = http.get(
    "http://localhost:8080/api/models/bmw/3-series/e21",
    () => new HttpResponse(null, { status: 404 }),
  );
  server.use(unknownGeneration);

  const found = await getGenerationFailureRates("bmw", "3-series", "e21");

  expect(found).toBeNull();
});

test("throws when the backend fails for a generation", async () => {
  const failingBackend = http.get(
    "http://localhost:8080/api/models/bmw/3-series/e90",
    () => new HttpResponse(null, { status: 500 }),
  );
  server.use(failingBackend);

  const reading = getGenerationFailureRates("bmw", "3-series", "e90");

  await expect(reading).rejects.toThrow("500");
});

test("returns the models of a known make", async () => {
  const toyota: MakeModels = {
    make: "Toyota",
    makeSlug: "toyota",
    models: [{ model: "Corolla", modelSlug: "corolla", inspectionResults: 640, ageBands: [] }],
  };
  const knownMake = http.get("http://localhost:8080/api/makes/toyota", () =>
    HttpResponse.json(toyota),
  );
  server.use(knownMake);

  const found = await getMakeModels("toyota");

  expect(found).toEqual(toyota);
});

test("returns null for an unknown make", async () => {
  const unknownMake = http.get(
    "http://localhost:8080/api/makes/unknown",
    () => new HttpResponse(null, { status: 404 }),
  );
  server.use(unknownMake);

  const found = await getMakeModels("unknown");

  expect(found).toBeNull();
});

test("throws when the backend fails for a make", async () => {
  const failingBackend = http.get(
    "http://localhost:8080/api/makes/toyota",
    () => new HttpResponse(null, { status: 500 }),
  );
  server.use(failingBackend);

  const reading = getMakeModels("toyota");

  await expect(reading).rejects.toThrow("500");
});
