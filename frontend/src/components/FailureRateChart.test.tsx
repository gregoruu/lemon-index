import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { RegistrationYearFailureRate } from "@/lib/api/models";
import { FailureRateChart } from "./FailureRateChart";

class ResizeObserverThatNeverFires {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", ResizeObserverThatNeverFires);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(500);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

const registrationYears = [twentyOhFour, twentyOhFive, sixToEight];

test("draws one dot for a single year and one in the middle of joined years", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const dots = container.querySelectorAll(".year-dot");
  const ticks = [...container.querySelectorAll(".year-tick")];
  const middleTick = ticks.find((tick) => tick.textContent === "2007");
  expect(dots).toHaveLength(3);
  expect(dots[2].getAttribute("cx")).toBe(middleTick?.getAttribute("x"));
});

test("marks the first registration years on the axis", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const ticks = container.querySelectorAll(".year-tick");
  const tickTexts = Array.from(ticks, (tick) => tick.textContent);
  expect(tickTexts).toEqual(["2004", "2005", "2006", "2007", "2008"]);
});

test("puts the newest year on the left", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const ticks = [...container.querySelectorAll(".year-tick")];
  const leftToRight = ticks.toSorted(
    (first, second) => Number(first.getAttribute("x")) - Number(second.getAttribute("x")),
  );
  expect(leftToRight.map((tick) => tick.textContent)).toEqual([
    "2008",
    "2007",
    "2006",
    "2005",
    "2004",
  ]);
});

test("names the open end of the axis", () => {
  const oldest = { ...twentyOhFour, fromYear: 1960 };

  const { container } = render(
    <FailureRateChart
      registrationYears={[oldest, twentyOhFive]}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const firstTick = container.querySelector(".year-tick");
  expect(firstTick?.textContent).toBe("2004 and older");
});

test("draws the 95% confidence interval as a band with smooth edges", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const band = container.querySelector(".confidence-band path");
  const bandOutline = band?.getAttribute("d");
  expect(bandOutline).toContain("C");
});

test("draws the model line as a smooth curve", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const line = container.querySelector(".model-line path");
  const outline = line?.getAttribute("d");
  expect(outline).toContain("C");
});

test("draws the average car line as a smooth curve", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const line = container.querySelector(".average-line path");
  const outline = line?.getAttribute("d");
  expect(outline).toContain("C");
});

test("names the chart for screen readers", () => {
  render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const chart = screen.getByRole("application");
  const chartName = chart.getAttribute("aria-label");
  expect(chartName).toBe(
    "Failure rate of the BMW 3 Series by first registration year, compared with the average car of the same year",
  );
});

test("breaks the lines and the interval at years without a result", () => {
  const twentyTen = { ...twentyOhFour, fromYear: 2010, toYear: 2010 };
  const twentyEleven = { ...twentyOhFour, fromYear: 2011, toYear: 2011 };

  const { container } = render(
    <FailureRateChart
      registrationYears={[...registrationYears, twentyTen, twentyEleven]}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const modelLine = container.querySelector(".model-line path")?.getAttribute("d");
  const averageLine = container.querySelector(".average-line path")?.getAttribute("d");
  const band = container.querySelector(".confidence-band path")?.getAttribute("d");
  expect(modelLine?.match(/M/g)).toHaveLength(2);
  expect(averageLine?.match(/M/g)).toHaveLength(2);
  expect(band?.match(/Z/g)).toHaveLength(2);
});

test("draws a year that stands alone after a gap", () => {
  const twentyTen = { ...twentyOhFour, fromYear: 2010, toYear: 2010 };

  const { container } = render(
    <FailureRateChart
      registrationYears={[...registrationYears, twentyTen]}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const loneYears = container.querySelectorAll(".lone-year");
  expect(loneYears).toHaveLength(1);
});

test("shows and announces nothing in a year without a result", () => {
  const twentyTen = { ...twentyOhFour, fromYear: 2010, toYear: 2010 };
  const { container } = render(
    <FailureRateChart
      registrationYears={[sixToEight, twentyTen]}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );
  const chart = screen.getByRole("application");

  act(() => {
    chart.focus();
  });
  const cursorInTheLastYear = container.querySelector(".year-cursor");
  fireEvent.keyDown(chart, { key: "ArrowLeft" });

  const liveRegion = container.querySelector('[aria-live="polite"]');
  const cursorInTheGap = container.querySelector(".year-cursor");
  const tooltip = container.querySelector(".failure-rate-tooltip");
  expect(cursorInTheLastYear).not.toBeNull();
  expect(liveRegion?.textContent).toBe("");
  expect(cursorInTheGap).toBeNull();
  expect(tooltip).toBeNull();
});

test("draws the interval of a lone year", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={[twentyOhFive]}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const interval = container.querySelector(".lone-interval");
  const height = Number(interval?.getAttribute("height"));
  expect(height).toBeGreaterThan(0);
});

test("keeps an empty live region while no year is active", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );

  const liveRegion = container.querySelector('[aria-live="polite"]');
  expect(liveRegion?.textContent).toBe("");
});

test("announces the year that the keyboard makes active", () => {
  const { container } = render(
    <FailureRateChart
      registrationYears={registrationYears}
      modelName="BMW 3 Series"
      generations={[]}
    />,
  );
  const chart = screen.getByRole("application");

  act(() => {
    chart.focus();
  });
  fireEvent.keyDown(chart, { key: "ArrowLeft" });

  const liveRegion = container.querySelector('[aria-live="polite"]');
  expect(liveRegion?.textContent).toBe(
    "First registered 2005: 23.1% failed, 95% confidence interval: 21.7%–24.6%. Average car first registered in 2005: 25.2%. 3,302 inspection results. Better than average.",
  );
});
