import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { MakeModel, MakeModels } from "@/lib/api/models";
import { MakeModelList } from "./MakeModelList";

afterEach(() => {
  cleanup();
});

const corolla: MakeModel = {
  model: "Corolla",
  modelSlug: "corolla",
  inspectionResults: 4000,
  overall: {
    failedVehicles: 300,
    expectedFailedVehicles: 400,
    ratio: 0.75,
    lower: 0.67,
    upper: 0.84,
    comparison: "BETTER",
  },
  ageBands: [],
};

const proace: MakeModel = {
  model: "Proace",
  modelSlug: "proace",
  inspectionResults: 100,
  overall: {
    failedVehicles: 13,
    expectedFailedVehicles: 10,
    ratio: 1.3,
    lower: 0.69,
    upper: 2.22,
    comparison: "ABOUT_AVERAGE",
  },
  ageBands: [],
};

const aygo: MakeModel = {
  model: "Aygo",
  modelSlug: "aygo",
  inspectionResults: 120,
  ageBands: [],
};

const toyota: MakeModels = {
  make: "Toyota",
  makeSlug: "toyota",
  models: [corolla, proace, aygo],
};

test("links every model to its page in the order of the API", () => {
  render(<MakeModelList makeModels={toyota} />);

  const links = screen.getAllByRole("link");
  const addresses = links.map((link) => link.getAttribute("href"));
  expect(addresses).toEqual([
    "/models/toyota/corolla",
    "/models/toyota/proace",
    "/models/toyota/aygo",
  ]);
});

test("shows the failure rate, the average car and the inspection results of a model", () => {
  render(<MakeModelList makeModels={toyota} />);

  const row = screen.getAllByRole("link")[0];
  expect(row.textContent).toBe("Corolla7.5% vs 10.0%Failed: 7.5%Average car of the same age: 10.0%Results: 4,000");
});

test("describes the place of a model against the average car", () => {
  render(<MakeModelList makeModels={toyota} />);

  const row = screen.getAllByRole("link")[0];
  const plot = within(row).getByRole("img");
  expect(plot.getAttribute("aria-label")).toBe(
    "0.75 times the failures of the average car of the same age, 95% confidence interval 0.67 to 0.84",
  );
});

test("shows a model without an overall comparison without a dot", () => {
  render(<MakeModelList makeModels={toyota} />);

  const row = screen.getAllByRole("link")[2];
  const dot = row.querySelector(".ratio-dot");
  expect(row.textContent).toContain("Aygo");
  expect(dot).toBeNull();
});

test("fades out an interval that goes past the scale", () => {
  render(<MakeModelList makeModels={toyota} />);

  const rows = screen.getAllByRole("link");
  const wholeInterval = rows[0].querySelector(".ratio-interval");
  const cutInterval = rows[1].querySelector(".ratio-interval");
  expect(wholeInterval?.className).not.toContain("to-transparent");
  expect(cutInterval?.className).toContain("to-transparent");
});

test("labels the scale with the average car in place of one", () => {
  render(<MakeModelList makeModels={{ ...toyota, models: [corolla] }} />);

  const zero = screen.getByText("0");
  const half = screen.getByText("0.5×");
  const averageCar = screen.getAllByText("Average car");
  const end = screen.getByText("1.5×");
  const one = screen.queryByText("1×");
  expect(zero.style.left).toBe("0%");
  expect(half).toBeTruthy();
  expect(averageCar).toHaveLength(1);
  expect(end.style.left).toBe("100%");
  expect(one).toBeNull();
});
