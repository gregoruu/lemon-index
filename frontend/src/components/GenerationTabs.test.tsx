import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { Generation } from "@/lib/api/models";
import { GenerationTabs } from "./GenerationTabs";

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

const generations = [e90, g20];

test("offers all years and each generation with its years", () => {
  render(<GenerationTabs makeSlug="bmw" modelSlug="3-series" generations={generations} />);

  const tabs = screen.getAllByRole("link");
  const tabTexts = tabs.map((tab) => tab.textContent);
  expect(tabTexts).toEqual(["All years", "G20 2019–", "E90 2005–2011"]);
});

test("links all years to the model page", () => {
  render(<GenerationTabs makeSlug="bmw" modelSlug="3-series" generations={generations} />);

  const allYears = screen.getByRole("link", { name: "All years" });
  expect(allYears.getAttribute("href")).toBe("/models/bmw/3-series");
});

test("links each generation to its own page", () => {
  render(<GenerationTabs makeSlug="bmw" modelSlug="3-series" generations={generations} />);

  const e90Tab = screen.getByRole("link", { name: /E90/ });
  expect(e90Tab.getAttribute("href")).toBe("/models/bmw/3-series/e90");
});

test("marks all years as the current tab on the model page", () => {
  render(<GenerationTabs makeSlug="bmw" modelSlug="3-series" generations={generations} />);

  const current = screen.getByRole("link", { current: "page" });
  expect(current.textContent).toBe("All years");
});

test("marks the generation as the current tab on its page", () => {
  render(
    <GenerationTabs
      makeSlug="bmw"
      modelSlug="3-series"
      generations={generations}
      activeSlug="g20"
    />,
  );

  const current = screen.getByRole("link", { current: "page" });
  expect(current.textContent).toBe("G20 2019–");
});
