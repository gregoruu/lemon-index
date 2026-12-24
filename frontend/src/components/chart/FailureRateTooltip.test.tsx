import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { ChartPoint } from "@/lib/model/failureRateChart";
import { FailureRateTooltip } from "./FailureRateTooltip";

afterEach(() => {
  cleanup();
});

const twentyTwentyOne: ChartPoint = {
  year: 2021,
  failureRate: 0.009,
  confidenceInterval: [0.0059, 0.0137],
  averageFailureRate: 0.0302,
  tooltip: {
    years: "First registered 2021",
    failureRate: "0.9%",
    confidenceInterval: "95% confidence interval: 0.6%–1.4%",
    averageCar: "Average car first registered in 2021",
    averageFailureRate: "3.0%",
    vehicles: "2,330 inspection results",
    comparison: "Better than average",
    announcement:
      "First registered 2021: 0.9% failed, 95% confidence interval: 0.6%–1.4%. Average car first registered in 2021: 3.0%. 2,330 inspection results. Better than average.",
  },
};

test("shows every value of the year", () => {
  const payload = [{ payload: twentyTwentyOne }];

  const { container } = render(
    <FailureRateTooltip name="TOYOTA RAV4" active payload={payload} />,
  );

  const lines = container.querySelectorAll("p");
  const lineTexts = Array.from(lines, (line) => line.textContent);
  expect(lineTexts).toEqual([
    "First registered 2021",
    "0.9% TOYOTA RAV4",
    "95% confidence interval: 0.6%–1.4%",
    "3.0% Average car first registered in 2021",
    "2,330 inspection results Better than average",
  ]);
});

test("shows nothing while no year is active", () => {
  const payload = [{ payload: twentyTwentyOne }];

  render(<FailureRateTooltip name="TOYOTA RAV4" active={false} payload={payload} />);

  const years = screen.queryByText("First registered 2021");
  expect(years).toBeNull();
});
