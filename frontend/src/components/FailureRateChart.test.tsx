import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { AgeBandFailureRate } from "@/lib/api/models";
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

const fourToFive: AgeBandFailureRate = {
  ageBand: "4-5",
  vehicles: 2330,
  failedVehicles: 21,
  failureRate: 0.009,
  lower: 0.0059,
  upper: 0.0137,
  averageFailureRate: 0.0302,
  comparison: "BETTER",
};

const twelveToThirteen: AgeBandFailureRate = {
  ageBand: "12-13",
  vehicles: 1044,
  failedVehicles: 144,
  failureRate: 0.1379,
  lower: 0.1184,
  upper: 0.16,
  averageFailureRate: 0.1493,
  comparison: "ABOUT_AVERAGE",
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

const ageBands = [fourToFive, twelveToThirteen, sixteenPlus];

test("draws one model point per age band", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const modelPoints = container.querySelectorAll(".model-point");
  expect(modelPoints).toHaveLength(3);
});

test("draws the 95% confidence interval as a band", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const band = container.querySelector(".confidence-band path");
  const bandOutline = band?.getAttribute("d");
  expect(bandOutline).toMatch(/^M/);
});

test("names the model, the interval and the average car in the legend", () => {
  render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const legendItems = screen.getAllByRole("listitem");
  const legendNames = legendItems.map((item) => item.textContent);
  expect(legendNames).toEqual([
    "TOYOTA RAV4",
    "95% confidence interval",
    "Average car of the same age",
  ]);
});

test("names the chart for screen readers", () => {
  render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const chart = screen.getByRole("application");
  const chartName = chart.getAttribute("aria-label");
  expect(chartName).toBe(
    "Failure rate of the TOYOTA RAV4 by car age, compared with the average car of the same age",
  );
});

test("labels the line ends with the model and the average car", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const endLabels = container.querySelector(".end-labels");
  expect(endLabels?.textContent).toBe("TOYOTA RAV4Average car");
});

test("leaves out the end labels when the model name is too long for them", () => {
  const { container } = render(
    <FailureRateChart ageBands={ageBands} name="MERCEDES-BENZ E 220 CDI" />,
  );

  const endLabels = container.querySelector(".end-labels");
  expect(endLabels).toBeNull();
});

test("draws the interval of a single age band as a vertical marker", () => {
  const oneAgeBand = [sixteenPlus];

  const { container } = render(<FailureRateChart ageBands={oneAgeBand} name="TOYOTA RAV4" />);

  const marker = container.querySelector(".confidence-marker");
  const markerHeight = Number(marker?.getAttribute("height"));
  expect(markerHeight).toBeGreaterThan(0);
});

test("draws no interval marker when the band can be drawn", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const marker = container.querySelector(".confidence-marker");
  expect(marker).toBeNull();
});

test("keeps an empty live region while no age band is active", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const liveRegion = container.querySelector('[aria-live="polite"]');
  expect(liveRegion?.textContent).toBe("");
});

test("announces the age band that the keyboard makes active", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);
  const chart = screen.getByRole("application");

  act(() => {
    chart.focus();
  });
  fireEvent.keyDown(chart, { key: "ArrowRight" });

  const liveRegion = container.querySelector('[aria-live="polite"]');
  expect(liveRegion?.textContent).toBe(
    "12-13 years old: 13.8% failed, 95% confidence interval: 11.8%–16.0%. Average car: 14.9%. 1,044 inspection results. About average.",
  );
});

test("draws the model line as a smooth curve", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const lines = container.querySelectorAll(".recharts-line-curve");
  const modelLine = lines[lines.length - 1];
  const outline = modelLine?.getAttribute("d");
  expect(outline).toContain("C");
});

test("draws the average car line as a smooth curve", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const lines = container.querySelectorAll(".recharts-line-curve");
  const averageLine = lines[0];
  const outline = averageLine?.getAttribute("d");
  expect(outline).toContain("C");
});

test("draws the confidence band with smooth edges", () => {
  const { container } = render(<FailureRateChart ageBands={ageBands} name="TOYOTA RAV4" />);

  const band = container.querySelector(".confidence-band path");
  const bandOutline = band?.getAttribute("d");
  expect(bandOutline).toContain("C");
});
