import { expect, test } from "vitest";
import type { ModelSummary } from "@/lib/api/models";
import { matchModels, modelHref, toSearchModel, type SearchModel } from "./modelSearch";
import { queryWordsOf } from "./searchWords";

function model(make: string, name: string, makeSlug: string, modelSlug: string): SearchModel {
  return { make, model: name, makeSlug, modelSlug, inspectionResults: 1000, ageBands: [] };
}

const passat = model("Volkswagen", "Passat", "volkswagen", "passat");
const golf = model("Volkswagen", "Golf", "volkswagen", "golf");
const octavia = model("Škoda", "Octavia", "skoda", "octavia");
const threeSeries = model("BMW", "3 Series", "bmw", "3-series");
const eClass = model("Mercedes-Benz", "E-Class", "mercedes-benz", "e-class");
const cClass = model("Mercedes-Benz", "C-Class", "mercedes-benz", "c-class");
const golfPlus = model("Volkswagen", "Golf Plus", "volkswagen", "golf-plus");
const models = [passat, golf, octavia, threeSeries, eClass, cClass, golfPlus];

function search(searched: SearchModel[], query: string): SearchModel[] {
  const { wholeWordMatches, partialMatches } = matchModels(searched, queryWordsOf(query));
  return [...wholeWordMatches, ...partialMatches];
}

function namesFound(query: string): string[] {
  const found = search(models, query);
  return found.map((foundModel) => foundModel.model);
}

test("finds a model by the start of its name", () => {
  expect(namesFound("pas")).toEqual(["Passat"]);
});

test("finds a model by its make and model together", () => {
  expect(namesFound("bmw 3 ser")).toEqual(["3 Series"]);
});

test("ignores accents and capitals", () => {
  expect(namesFound("SKODA oct")).toEqual(["Octavia"]);
});

test("reads vw as Volkswagen", () => {
  expect(namesFound("vw")).toEqual(["Passat", "Golf", "Golf Plus"]);
});

test("reads a hyphen as a space", () => {
  expect(namesFound("mercedes e class")).toEqual(["E-Class"]);
});

test("does not match a single letter inside a word", () => {
  expect(namesFound("mercedes e")).toEqual(["E-Class"]);
});

test("matches three or more letters inside a name", () => {
  expect(namesFound("ssat")).toEqual(["Passat"]);
});

test("lists models whose model name matches before models whose make matches", () => {
  const golfMake = model("Golf Motors", "Roadster", "golf-motors", "roadster");
  const found = search([golfMake, golf], "golf");

  const names = found.map((foundModel) => foundModel.model);
  expect(names).toEqual(["Golf", "Roadster"]);
});

test("lists a model named exactly as typed before partial matches", () => {
  const claClass = model("Mercedes-Benz", "CLA-Class", "mercedes-benz", "cla-class");
  const found = search([eClass, cClass, claClass], "mercedes cla-class");

  const names = found.map((foundModel) => foundModel.model);
  expect(names).toEqual(["CLA-Class", "E-Class", "C-Class"]);
});

test("keeps the given order within each group", () => {
  expect(namesFound("golf")).toEqual(["Golf", "Golf Plus"]);
});

test("finds nothing for an empty query", () => {
  expect(namesFound("   ")).toEqual([]);
});

test("links a model to its page", () => {
  expect(modelHref(threeSeries)).toBe("/models/bmw/3-series");
});

test("rounds the rates for the browser", () => {
  const summary: ModelSummary = {
    make: "Toyota",
    model: "Corolla",
    makeSlug: "toyota",
    modelSlug: "corolla",
    inspectionResults: 640,
    ageBands: [{ ageBand: "8-9", failureRate: 0.123456, averageFailureRate: 0.17149 }],
    generations: [],
  };

  const corolla = toSearchModel(summary);

  expect(corolla.ageBands).toEqual([{ failureRate: 0.123, averageFailureRate: 0.171 }]);
  expect(corolla.inspectionResults).toBe(640);
});
