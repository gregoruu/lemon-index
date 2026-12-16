import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { ChartPoint } from "@/lib/failureRateChart";
import { FailureRateTooltip } from "./FailureRateTooltip";

afterEach(() => {
  cleanup();
});

const fourToFive: ChartPoint = {
  ageBand: "4-5",
  failureRate: 0.009,
  confidenceInterval: [0.0059, 0.0137],
  averageFailureRate: 0.0302,
  tooltip: {
    age: "4-5 years old",
    failureRate: "0.9%",
    confidenceInterval: "95% confidence interval: 0.6%–1.4%",
    averageFailureRate: "3.0%",
    vehicles: "2,330 inspection results",
    comparison: "Better than average",
    announcement:
      "4-5 years old: 0.9% failed, 95% confidence interval: 0.6%–1.4%. Average car: 3.0%. 2,330 inspection results. Better than average.",
  },
};

test("shows every value of the age band", () => {
  const payload = [{ payload: fourToFive }];

  const { container } = render(
    <FailureRateTooltip name="TOYOTA RAV4" active payload={payload} />,
  );

  const lines = container.querySelectorAll("p");
  const lineTexts = Array.from(lines, (line) => line.textContent);
  expect(lineTexts).toEqual([
    "4-5 years old",
    "0.9% TOYOTA RAV4",
    "95% confidence interval: 0.6%–1.4%",
    "3.0% Average car",
    "2,330 inspection results Better than average",
  ]);
});

test("shows nothing while no age band is active", () => {
  const payload = [{ payload: fourToFive }];

  render(<FailureRateTooltip name="TOYOTA RAV4" active={false} payload={payload} />);

  const age = screen.queryByText("4-5 years old");
  expect(age).toBeNull();
});
