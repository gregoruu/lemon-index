import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { RegistrationYearFailureRate } from "@/lib/api/models";
import { FailureRateSummary } from "./FailureRateSummary";

afterEach(() => {
  cleanup();
});

const e90Total: RegistrationYearFailureRate = {
  fromYear: 2005,
  toYear: 2011,
  vehicles: 22715,
  failedVehicles: 3901,
  failureRate: 0.1717,
  lower: 0.1669,
  upper: 0.1767,
  averageFailureRate: 0.2104,
  comparison: "BETTER",
};

test("shows the rate, the average car, the interval and the inspection results", () => {
  render(<FailureRateSummary modelName="BMW 3 Series" generationCode="E90" total={e90Total} />);

  const terms = screen.getAllByRole("term");
  const values = screen.getAllByRole("definition");
  const termTexts = terms.map((term) => term.textContent);
  const valueTexts = values.map((value) => value.textContent);
  expect(termTexts).toEqual([
    "BMW 3 Series E90",
    "Average car",
    "95% interval",
    "Inspection results",
  ]);
  expect(valueTexts).toEqual(["17.2%", "21.0%", "16.7%–17.7%", "22,715"]);
});

test("says when a generation has too few results", () => {
  render(
    <FailureRateSummary
      modelName="Mercedes-Benz C-Class"
      generationCode="W206"
      total={undefined}
    />,
  );

  const message = screen.getByText(
    "Fewer than 100 inspection results for the Mercedes-Benz C-Class W206",
  );
  expect(message).toBeTruthy();
});
