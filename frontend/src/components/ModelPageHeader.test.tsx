import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { AgeBandFailureRate, Generation, ModelFailureRates } from "@/lib/api/models";
import { ModelPageHeader } from "./ModelPageHeader";

afterEach(() => {
  cleanup();
});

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

const sixteenPlus: AgeBandFailureRate = {
  ageBand: "16+",
  vehicles: 6159,
  failedVehicles: 1300,
  failureRate: 0.211,
  lower: 0.2,
  upper: 0.22,
  averageFailureRate: 0.25,
  comparison: "BETTER",
};

const threeSeries: ModelFailureRates = {
  make: "BMW",
  model: "3 SERIES",
  years: [2019, 2020, 2021, 2022, 2023, 2024, 2025],
  ageBands: [sixteenPlus],
  generations: [e90, g20],
};

const threeSeriesE90: ModelFailureRates = { ...threeSeries, generation: e90 };

const threeSeriesG20: ModelFailureRates = { ...threeSeries, generation: g20 };

function factValue(label: string) {
  const term = screen.getByText(label, { selector: "dt" });
  return term.nextElementSibling?.textContent;
}

test("leads back to the models and the make", () => {
  render(<ModelPageHeader failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const models = screen.getByRole("link", { name: "Models" });
  expect(models.getAttribute("href")).toBe("/");
  const make = screen.getByRole("link", { name: "BMW" });
  expect(make.getAttribute("href")).toBe("/models/bmw");
});

test("names the model in the heading", () => {
  render(<ModelPageHeader failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const heading = screen.getByRole("heading", { level: 1 });
  expect(heading.textContent).toBe("BMW 3 SERIES");
});

test("adds the generation code to the heading of a generation", () => {
  render(<ModelPageHeader failureRates={threeSeriesE90} makeSlug="bmw" modelSlug="3-series" />);

  const heading = screen.getByRole("heading", { level: 1 });
  const code = screen.getByText("E90");
  expect(heading.textContent).toBe("BMW 3 SERIES E90");
  expect(heading.contains(code)).toBe(true);
});

test("describes what the page shows", () => {
  render(<ModelPageHeader failureRates={threeSeriesE90} makeSlug="bmw" modelSlug="3-series" />);

  const description = screen.getByText(
    "How often the BMW 3 SERIES E90 fails its periodic inspection at each age, compared with the average car of the same age, and which faults it fails for.",
  );
  expect(description).toBeTruthy();
});

test("gives the number of inspection results", () => {
  render(<ModelPageHeader failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const results = factValue("Inspection results");
  expect(results).toBe("6,159");
});

test("gives the first and the last inspection year", () => {
  render(<ModelPageHeader failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const years = factValue("Inspection years");
  expect(years).toBe("2019–2025");
});

test("says all years are first registered on the model page", () => {
  render(<ModelPageHeader failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const registered = factValue("First registered");
  expect(registered).toBe("all years");
});

test("gives the first registration years of a generation", () => {
  render(<ModelPageHeader failureRates={threeSeriesE90} makeSlug="bmw" modelSlug="3-series" />);

  const registered = factValue("First registered");
  expect(registered).toBe("2005–2011");
});

test("gives the start year of the newest generation", () => {
  render(<ModelPageHeader failureRates={threeSeriesG20} makeSlug="bmw" modelSlug="3-series" />);

  const registered = factValue("First registered");
  expect(registered).toBe("from 2019");
});

test("reserves the space of the longest title among the other pages of the model", () => {
  const { container } = render(<ModelPageHeader failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const reserved = container.querySelectorAll('[aria-hidden="true"].invisible');
  const reservedTexts = Array.from(reserved, (element) => element.textContent);
  expect(reservedTexts).toContain("BMW 3 SERIES G20");
  expect(reservedTexts).toContain(
    "How often the BMW 3 SERIES G20 fails its periodic inspection at each age, compared with the average car of the same age, and which faults it fails for.",
  );
});

test("does not link the make when the model has no results to show", () => {
  const withoutResults = { ...threeSeries, ageBands: [] };

  render(<ModelPageHeader failureRates={withoutResults} makeSlug="bmw" modelSlug="3-series" />);

  const makeLinks = screen.queryAllByRole("link", { name: /BMW/ });
  expect(makeLinks).toEqual([]);
});

test("links to all models of the make", () => {
  render(<ModelPageHeader failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const allModels = screen.getByRole("link", { name: "All BMW models" });
  expect(allModels.getAttribute("href")).toBe("/models/bmw");
});

test("links to the comparison of the generation", () => {
  render(<ModelPageHeader failureRates={threeSeriesE90} makeSlug="bmw" modelSlug="3-series" />);

  const compare = screen.getByRole("link", { name: "Compare" });
  expect(compare.getAttribute("href")).toBe("/compare?cars=bmw/3-series/e90");
});

test("links to the comparison of the model", () => {
  render(<ModelPageHeader failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const compare = screen.getByRole("link", { name: "Compare" });
  expect(compare.getAttribute("href")).toBe("/compare?cars=bmw/3-series");
});

test("has no comparison link without age bands", () => {
  const withoutAgeBands: ModelFailureRates = { ...threeSeries, ageBands: [] };
  render(<ModelPageHeader failureRates={withoutAgeBands} makeSlug="bmw" modelSlug="3-series" />);

  const compare = screen.queryByRole("link", { name: "Compare" });
  expect(compare).toBeNull();
});
