import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { RegistrationYearFailureRate } from "@/lib/api/models";
import { yearSpans } from "@/lib/model/registrationYears";
import { FailureRateTable } from "./FailureRateTable";

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  cleanup();
});

const twentyOhFour: RegistrationYearFailureRate = {
  fromYear: 2004,
  toYear: 2004,
  vehicles: 3751,
  failedVehicles: 1050,
  failureRate: 0.28,
  lower: 0.2658,
  upper: 0.2946,
  averageFailureRate: 0.266,
  comparison: "ABOUT_AVERAGE",
};

const twentyOhFive: RegistrationYearFailureRate = {
  fromYear: 2005,
  toYear: 2005,
  vehicles: 3302,
  failedVehicles: 763,
  failureRate: 0.2311,
  lower: 0.217,
  upper: 0.2458,
  averageFailureRate: 0.2517,
  comparison: "BETTER",
};

const sixToEight: RegistrationYearFailureRate = {
  fromYear: 2006,
  toYear: 2008,
  vehicles: 4263,
  failedVehicles: 673,
  failureRate: 0.1579,
  lower: 0.1472,
  upper: 0.1691,
  averageFailureRate: 0.202,
  comparison: "BETTER",
};

test("shows the column headers", () => {
  render(<FailureRateTable spans={[]} />);

  const headers = screen.getAllByRole("columnheader");
  const headerTexts = headers.map((header) => header.textContent);
  expect(headerTexts).toEqual([
    "First registered",
    "Failed",
    "95% confidence interval",
    "Average car of the same year",
    "Inspection results",
    "Compared with the average car",
  ]);
});

test("shows one row per registration year, the newest first", () => {
  const spans = yearSpans([twentyOhFour, twentyOhFive, sixToEight], []);

  render(<FailureRateTable spans={spans} />);

  const rowHeaders = screen.getAllByRole("rowheader");
  const years = rowHeaders.map((rowHeader) => rowHeader.textContent);
  expect(years).toEqual(["2006–2008", "2005", "2004"]);
});

test("shows the rate, interval, average, results and comparison of a year", () => {
  const spans = yearSpans([sixToEight], []);

  render(<FailureRateTable spans={spans} />);

  const cells = screen.getAllByRole("cell");
  const cellTexts = cells.map((cell) => cell.textContent);
  expect(cellTexts).toEqual(["15.8%", "14.7%–16.9%", "20.2%", "4,263", "Better than average"]);
});

test("names a year that is worse than the average car", () => {
  const spans = yearSpans([{ ...twentyOhFour, comparison: "WORSE" }], []);

  render(<FailureRateTable spans={spans} />);

  const comparison = screen.getByText("Worse than average");
  expect(comparison).toBeTruthy();
});

test("shows ten years first, more with a button and less again", () => {
  const years = Array.from({ length: 15 }, (_, index) => 2007 + index);
  const rates = years.map((year) => ({ ...twentyOhFive, fromYear: year, toYear: year }));
  render(<FailureRateTable spans={yearSpans(rates, [])} />);
  const [newest] = screen.getAllByRole("rowheader");
  expect(newest.textContent).toBe("2021");
  expect(screen.getAllByRole("rowheader")).toHaveLength(10);

  fireEvent.click(screen.getByRole("button", { name: "Show more years" }));

  expect(screen.getAllByRole("rowheader")).toHaveLength(15);
  expect(screen.queryByRole("button", { name: "Show more years" })).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Show less" }));

  expect(screen.getAllByRole("rowheader")).toHaveLength(10);
  expect(screen.queryByRole("button", { name: "Show less" })).toBeNull();
});
