import { expect, test } from "vitest";
import type { AgeBandFailureRate, OverallComparison } from "@/lib/api/models";
import { methodNote } from "./methodNote";

const fourToFive: AgeBandFailureRate = {
  ageBand: "4-5",
  vehicles: 8489,
  failedVehicles: 76,
  failureRate: 0.009,
  lower: 0.0071,
  upper: 0.0112,
  averageFailureRate: 0.0302,
  comparison: "BETTER",
};

const sixteenPlus: AgeBandFailureRate = {
  ageBand: "16+",
  vehicles: 2379,
  failedVehicles: 530,
  failureRate: 0.2228,
  lower: 0.2066,
  upper: 0.2398,
  averageFailureRate: 0.2539,
  comparison: "BETTER",
};

const rav4: OverallComparison = {
  failedVehicles: 606,
  expectedFailedVehicles: 860.4,
  ratio: 0.7767,
  lower: 0.7286,
  upper: 0.8271,
  comparison: "BETTER",
};

test("describes the data, the method and the overall result", () => {
  const ageBands = [fourToFive, sixteenPlus];
  const years = [2024, 2025];

  const note = methodNote(ageBands, years, rav4);

  expect(note).toBe(
    "Based on 10,868 inspection results (each car counts once per year) in 2024–2025. " +
      "A car counts as failed when a periodic inspection that year did not pass " +
      "(re-inspections are not counted). " +
      "Each age group is compared with every passenger car of the same age; " +
      "only groups with at least 100 inspection results are shown. " +
      "The shaded band is the 95% confidence interval: the true rate is almost certainly inside it. " +
      "Overall: 22% less often (95% confidence interval: 17% to 27% less).",
  );
});

test("names a single inspection year on its own", () => {
  const ageBands = [sixteenPlus];
  const years = [2025];

  const note = methodNote(ageBands, years, rav4);

  expect(note).toMatch(/^Based on 2,379 inspection results \(each car counts once per year\) in 2025\. /);
});
