import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { LineCar } from "@/lib/home/inspectionLine";
import { InspectionLine } from "./InspectionLine";

class ResizeObserverThatNeverFires {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", ResizeObserverThatNeverFires);
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1280);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const audi: LineCar = {
  href: "/models/audi/a4",
  name: "Audi A4",
  years: "2010",
  body: "sedan",
  color: "#3b4252",
  failureRate: 0.106,
  averageFailureRate: 0.169,
};

test("says what failed and what it is compared with, and links to the model", () => {
  render(<InspectionLine cars={[audi]} />);

  const result = screen.getByRole("link");
  expect(result.textContent).toBe(
    "Audi A4, first registered 2010 10.6% failed Average car first registered in 2010: 16.9%",
  );
  expect(result.getAttribute("href")).toBe("/models/audi/a4");
});

test("sends twenty cars and marks two of them as failing", async () => {
  const { container } = render(<InspectionLine cars={[audi]} />);

  await vi.waitFor(() => expect(container.querySelectorAll(".line-car")).toHaveLength(20));
  expect(container.querySelectorAll('.line-car[data-fails="true"]')).toHaveLength(2);
});

test("pauses and plays the cars", () => {
  render(<InspectionLine cars={[audi]} />);

  fireEvent.click(screen.getByRole("button", { name: "Pause the cars" }));
  expect(screen.getByRole("button", { name: "Start the cars" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Start the cars" }));
  expect(screen.getByRole("button", { name: "Pause the cars" })).toBeTruthy();
});
