import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { AgeBandFailureRate } from "@/lib/api/models";
import { FailureRateTable } from "./FailureRateTable";

afterEach(() => {
  cleanup();
});

test("shows the column headers", () => {
  render(<FailureRateTable ageBands={[]} />);

  const headers = screen.getAllByRole("columnheader");
  const headerTexts = headers.map((header) => header.textContent);
  expect(headerTexts).toEqual([
    "Age (years)",
    "Failed",
    "95% confidence interval",
    "Average car",
    "Inspection results",
    "Compared with average",
  ]);
});

test("shows one row per age band in API order", () => {
  const fourToFive: AgeBandFailureRate = {
    ageBand: "4-5",
    vehicles: 2097,
    failedVehicles: 61,
    failureRate: 0.029,
    lower: 0.023,
    upper: 0.037,
    averageFailureRate: 0.03,
    comparison: "ABOUT_AVERAGE",
  };
  const eightToNine: AgeBandFailureRate = {
    ageBand: "8-9",
    vehicles: 794,
    failedVehicles: 49,
    failureRate: 0.062,
    lower: 0.047,
    upper: 0.081,
    averageFailureRate: 0.085,
    comparison: "BETTER",
  };
  const sixteenPlus: AgeBandFailureRate = {
    ageBand: "16+",
    vehicles: 3539,
    failedVehicles: 749,
    failureRate: 0.212,
    lower: 0.199,
    upper: 0.225,
    averageFailureRate: 0.254,
    comparison: "BETTER",
  };
  const ageBands = [eightToNine, sixteenPlus, fourToFive];

  render(<FailureRateTable ageBands={ageBands} />);

  const rowHeaders = screen.getAllByRole("rowheader");
  const shownAgeBands = rowHeaders.map((rowHeader) => rowHeader.textContent);
  expect(shownAgeBands).toEqual(["8-9", "16+", "4-5"]);
});

test("shows the rate, interval, average and vehicles of an age band", () => {
  const eightToNine: AgeBandFailureRate = {
    ageBand: "8-9",
    vehicles: 794,
    failedVehicles: 49,
    failureRate: 0.0617,
    lower: 0.047,
    upper: 0.0806,
    averageFailureRate: 0.085,
    comparison: "BETTER",
  };
  const ageBands = [eightToNine];

  render(<FailureRateTable ageBands={ageBands} />);

  const cells = screen.getAllByRole("cell");
  const cellTexts = cells.map((cell) => cell.textContent);
  expect(cellTexts).toEqual([
    "6.2%",
    "4.7%–8.1%",
    "8.5%",
    "794",
    "Better than average",
  ]);
});

test("names how each age band compares with the average car", () => {
  const fourToFive: AgeBandFailureRate = {
    ageBand: "4-5",
    vehicles: 2330,
    failedVehicles: 21,
    failureRate: 0.009,
    lower: 0.006,
    upper: 0.013,
    averageFailureRate: 0.03,
    comparison: "BETTER",
  };
  const twelveToThirteen: AgeBandFailureRate = {
    ageBand: "12-13",
    vehicles: 1044,
    failedVehicles: 144,
    failureRate: 0.138,
    lower: 0.118,
    upper: 0.16,
    averageFailureRate: 0.149,
    comparison: "ABOUT_AVERAGE",
  };
  const sixteenPlus: AgeBandFailureRate = {
    ageBand: "16+",
    vehicles: 1803,
    failedVehicles: 513,
    failureRate: 0.285,
    lower: 0.264,
    upper: 0.306,
    averageFailureRate: 0.254,
    comparison: "WORSE",
  };
  const ageBands = [fourToFive, twelveToThirteen, sixteenPlus];

  render(<FailureRateTable ageBands={ageBands} />);

  const rows = screen.getAllByRole("row");
  const ageBandRows = rows.slice(1);
  const comparisons = ageBandRows.map((row) => row.lastElementChild?.textContent);
  expect(comparisons).toEqual([
    "Better than average",
    "About average",
    "Worse than average",
  ]);
});
