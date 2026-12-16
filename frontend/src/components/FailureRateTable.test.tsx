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
    "Vanus (aastat)",
    "Läbi kukkunud",
    "95% usaldusvahemik",
    "Sama vanusega autode keskmine",
    "Autosid",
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
  expect(cellTexts).toEqual(["6,2%", "4,7%–8,1%", "8,5%", "794"]);
});
