import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { Generation, ModelFailureRates } from "@/lib/api/models";
import { ChartCard } from "./ChartCard";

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

const threeSeries: ModelFailureRates = {
  make: "BMW",
  model: "3 SERIES",
  years: [2024, 2025],
  registrationYears: [],
  ageBands: [],
  generations: [e90],
};

const threeSeriesE90: ModelFailureRates = { ...threeSeries, generation: e90 };

const niva: ModelFailureRates = {
  make: "LADA",
  model: "NIVA",
  years: [2024, 2025],
  registrationYears: [],
  ageBands: [],
  generations: [],
};

test("says there are no results in place of the chart when no registration year has enough cars", () => {
  render(<ChartCard failureRates={threeSeriesE90} makeSlug="bmw" modelSlug="3-series" />);

  const noResults = screen.getByText(
    "Fewer than 100 inspection results, so there is nothing to show yet.",
  );
  expect(noResults).toBeTruthy();
});

test("shows the generation tabs when the model has generations", () => {
  render(<ChartCard failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const tabs = screen.getByRole("navigation", { name: "Generations" });
  expect(tabs).toBeTruthy();
});

test("shows no generation tabs when the model has no generations", () => {
  render(<ChartCard failureRates={niva} makeSlug="lada" modelSlug="niva" />);

  const tabs = screen.queryByRole("navigation", { name: "Generations" });
  expect(tabs).toBeNull();
});

test("links to the source of the generation years on a generation page", () => {
  render(<ChartCard failureRates={threeSeriesE90} makeSlug="bmw" modelSlug="3-series" />);

  const source = screen.getByRole("link", { name: "Generation years from Wikipedia" });
  expect(source.getAttribute("href")).toBe("https://en.wikipedia.org/wiki/BMW_3_Series_(E90)");
});

test("gives no generation source on the model page", () => {
  render(<ChartCard failureRates={threeSeries} makeSlug="bmw" modelSlug="3-series" />);

  const source = screen.queryByRole("link", { name: "Generation years from Wikipedia" });
  expect(source).toBeNull();
});
