import { expect, test } from "vitest";
import type { GenerationSummary } from "@/lib/api/models";
import { resultHref, searchCars, searchHome, type HomeSearchModel } from "./homeSearch";

function model(
  make: string,
  name: string,
  makeSlug: string,
  modelSlug: string,
  codes: string[] = [],
): HomeSearchModel {
  const generations = codes.map(generation);
  return { make, model: name, makeSlug, modelSlug, inspectionResults: 1000, ageBands: [], generations };
}

function generation(code: string): GenerationSummary {
  const slug = code.toLowerCase().replaceAll(" ", "-");
  return { code, slug, fromYear: 2005, toYear: 2011 };
}

const models = [
  model("Volkswagen", "Passat", "volkswagen", "passat", ["B7", "B8"]),
  model("Volkswagen", "Golf", "volkswagen", "golf", ["Mk4", "Mk5"]),
  model("BMW", "3 Series", "bmw", "3-series", ["E46", "E90", "F30"]),
  model("BMW", "5 Series", "bmw", "5-series", ["E60"]),
  model("Audi", "A4", "audi", "a4", ["B7", "B8"]),
  model("Volvo", "XC90", "volvo", "xc90", ["1st gen", "2nd gen"]),
  model("Audi", "A5", "audi", "a5", ["8T"]),
  model("Volkswagen", "Jetta", "volkswagen", "jetta", ["A5"]),
  model("Mercedes-Benz", "C-Class", "mercedes-benz", "c-class", ["W204"]),
  model("Mercedes-Benz", "CLS-Class", "mercedes-benz", "cls-class", ["C219"]),
  model("Opel", "Corsa", "opel", "corsa", ["C", "D"]),
  model("Opel", "Astra", "opel", "astra", ["H"]),
  model("Mazda", "3", "mazda", "3", ["BM"]),
  model("Škoda", "Octavia", "skoda", "octavia", ["1Z"]),
  model("Mitsubishi", "Lancer", "mitsubishi", "lancer"),
  model("Land Rover", "Discovery", "land-rover", "discovery", ["Series II"]),
  model("Toyota", "C-HR", "toyota", "c-hr"),
  model("Chrysler", "Voyager", "chrysler", "voyager"),
  model("MINI", "Cooper", "mini", "cooper", ["R50"]),
];

function hrefsFound(query: string): string[] {
  const results = searchHome(models, query, 8);
  return results.map(resultHref);
}

test("lists a make before its models", () => {
  expect(hrefsFound("bmw")).toEqual(["/models/bmw", "/models/bmw/3-series", "/models/bmw/5-series"]);
});

test("counts the models of a make", () => {
  const [bmw] = searchHome(models, "bmw", 8);

  expect(bmw).toEqual({ kind: "make", make: "BMW", makeSlug: "bmw", modelCount: 2 });
});

test("finds a make by its short name", () => {
  const [firstHref] = hrefsFound("vw");

  expect(firstHref).toBe("/models/volkswagen");
});

test("finds a make by the start of its name", () => {
  const [firstHref] = hrefsFound("merc");

  expect(firstHref).toBe("/models/mercedes-benz");
});

test("finds a make without its accent", () => {
  expect(hrefsFound("skoda")).toEqual(["/models/skoda", "/models/skoda/octavia"]);
});

test("leaves the make out when a model is typed too", () => {
  expect(hrefsFound("bmw 5")).toEqual(["/models/bmw/5-series"]);
});

test("lists at most three makes before the models", () => {
  expect(hrefsFound("m")).toEqual([
    "/models/mercedes-benz",
    "/models/mazda",
    "/models/mitsubishi",
    "/models/mercedes-benz/c-class",
    "/models/mercedes-benz/cls-class",
    "/models/mazda/3",
    "/models/mitsubishi/lancer",
    "/models/mini/cooper",
  ]);
});

test("finds a generation by its code", () => {
  expect(hrefsFound("e90")).toEqual(["/models/bmw/3-series/e90"]);
});

test("finds a generation by its model and code", () => {
  expect(hrefsFound("golf mk5")).toEqual(["/models/volkswagen/golf/mk5"]);
});

test("finds a generation of a model with several words", () => {
  expect(hrefsFound("3 series f30")).toEqual(["/models/bmw/3-series/f30"]);
});

test("finds a generation when the code comes first", () => {
  expect(hrefsFound("e46 bmw")).toEqual(["/models/bmw/3-series/e46"]);
});

test("reads a code typed with a space", () => {
  expect(hrefsFound("golf mk 5")).toEqual(["/models/volkswagen/golf/mk5"]);
});

test("finds a generation whose code has two words", () => {
  expect(hrefsFound("xc90 2nd gen")).toEqual(["/models/volvo/xc90/2nd-gen"]);
});

test("lists the same code in several models in the given order", () => {
  expect(hrefsFound("b8")).toEqual(["/models/volkswagen/passat/b8", "/models/audi/a4/b8"]);
});

test("lists only the generation of the model that was typed", () => {
  expect(hrefsFound("a4 b8")).toEqual(["/models/audi/a4/b8"]);
});

test("lists no generations for a plain model query", () => {
  expect(hrefsFound("golf")).toEqual(["/models/volkswagen/golf"]);
});

test("lists no generations of another model for a query of two words", () => {
  expect(hrefsFound("c class")).toEqual([
    "/models/mercedes-benz/c-class",
    "/models/mercedes-benz/cls-class",
  ]);
});

test("lists a model before a generation with the same name", () => {
  expect(hrefsFound("a5")).toEqual(["/models/audi/a5", "/models/volkswagen/jetta/a5"]);
});

test("lists generations while the code is still being typed", () => {
  expect(hrefsFound("golf mk")).toEqual(["/models/volkswagen/golf/mk4", "/models/volkswagen/golf/mk5"]);
});

test("finds a generation with a code of one letter by its model", () => {
  expect(hrefsFound("corsa c")).toEqual(["/models/opel/corsa/c", "/models/opel/corsa"]);
});

test("does not read a single letter after a make as a code", () => {
  expect(hrefsFound("opel c")).toEqual(["/models/opel/corsa"]);
});

test("lists models before a code of letters only", () => {
  expect(hrefsFound("bm")).toEqual([
    "/models/bmw",
    "/models/bmw/3-series",
    "/models/bmw/5-series",
    "/models/mazda/3/bm",
  ]);
});

test("returns at most the limit", () => {
  const results = searchHome(models, "volkswagen", 2);

  expect(results).toHaveLength(2);
});

test("finds nothing for an empty query", () => {
  expect(hrefsFound("   ")).toEqual([]);
});

test("finds nothing for an unknown name", () => {
  expect(hrefsFound("xyz")).toEqual([]);
});

test("finds a generation by its number after the model", () => {
  expect(hrefsFound("golf 5")).toEqual(["/models/volkswagen/golf/mk5"]);
});

test("finds a numbered generation written as an ordinal", () => {
  expect(hrefsFound("xc90 2")).toEqual(["/models/volvo/xc90/2nd-gen"]);
});

test("lists no generations for a number alone", () => {
  expect(hrefsFound("5")).toEqual(["/models/bmw/5-series"]);
});

test("finds a Roman numeral by its number", () => {
  const megane = model("Renault", "Megane", "renault", "megane", ["I", "II"]);

  const results = searchHome([megane], "megane 2", 8);

  const hrefs = results.map(resultHref);
  expect(hrefs).toEqual(["/models/renault/megane/ii"]);
});

test("finds a series numeral by its number", () => {
  expect(hrefsFound("discovery 2")).toEqual(["/models/land-rover/discovery/series-ii"]);
});

test("finds a numbered generation by its Roman numeral", () => {
  expect(hrefsFound("golf iv")).toEqual(["/models/volkswagen/golf/mk4"]);
});

test("finds a generation written with the word gen", () => {
  expect(hrefsFound("xc90 gen 2")).toEqual(["/models/volvo/xc90/2nd-gen"]);
});

test("does not read a hyphenated model as the start of a make", () => {
  expect(hrefsFound("c-hr")).toEqual(["/models/toyota/c-hr"]);
});

test("finds a make of two words by the start of each", () => {
  const [firstHref] = hrefsFound("land ro");

  expect(firstHref).toBe("/models/land-rover");
});

test("lists no half-typed codes when the query names a model", () => {
  const xv = model("Subaru", "XV", "subaru", "xv");
  const camry = model("Toyota", "Camry", "toyota", "camry", ["XV40", "XV50"]);

  const results = searchHome([camry, xv], "xv", 8);

  const hrefs = results.map(resultHref);
  expect(hrefs).toEqual(["/models/subaru/xv"]);
});

test("searches for a car without makes", () => {
  const hrefs = searchCars(models, "bmw").map(resultHref);

  expect(hrefs).toEqual(["/models/bmw/3-series", "/models/bmw/5-series"]);
});

test("searches for a car by the code of its generation", () => {
  const hrefs = searchCars(models, "golf 5").map(resultHref);

  expect(hrefs).toEqual(["/models/volkswagen/golf/mk5"]);
});
