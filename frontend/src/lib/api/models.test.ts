import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { getModelFailureRates, type ModelFailureRates } from "./models";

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
