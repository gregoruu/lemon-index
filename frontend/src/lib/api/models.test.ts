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
      },
    ],
  };
  const knownModel = http.get(
    "http://localhost:8080/api/models/TOYOTA/COROLLA",
    () => HttpResponse.json(corolla),
  );
  server.use(knownModel);

  const found = await getModelFailureRates("TOYOTA", "COROLLA");

  expect(found).toEqual(corolla);
});

test("returns null for an unknown model", async () => {
  const unknownModel = http.get(
    "http://localhost:8080/api/models/TOYOTA/UNKNOWN",
    () => new HttpResponse(null, { status: 404 }),
  );
  server.use(unknownModel);

  const found = await getModelFailureRates("TOYOTA", "UNKNOWN");

  expect(found).toBeNull();
});

test("throws when the backend fails", async () => {
  const failingBackend = http.get(
    "http://localhost:8080/api/models/TOYOTA/COROLLA",
    () => new HttpResponse(null, { status: 500 }),
  );
  server.use(failingBackend);

  const reading = getModelFailureRates("TOYOTA", "COROLLA");

  await expect(reading).rejects.toThrow("500");
});

test('calls /api/models/CHRYSLER/TOWN%20%26%20COUNTRY for the model "TOWN & COUNTRY"', async () => {
  const townAndCountry: ModelFailureRates = {
    make: "CHRYSLER",
    model: "TOWN & COUNTRY",
    years: [2024, 2025],
    ageBands: [],
  };
  let requestedPath = "";
  const anyModel = http.get(
    "http://localhost:8080/api/models/:make/:model",
    ({ request }) => {
      const url = new URL(request.url);
      requestedPath = url.pathname;
      return HttpResponse.json(townAndCountry);
    },
  );
  server.use(anyModel);

  await getModelFailureRates("CHRYSLER", "TOWN & COUNTRY");

  expect(requestedPath).toBe("/api/models/CHRYSLER/TOWN%20%26%20COUNTRY");
});
