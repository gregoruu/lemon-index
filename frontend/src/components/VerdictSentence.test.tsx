import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { OverallComparison } from "@/lib/api/models";
import { VerdictSentence } from "./VerdictSentence";

afterEach(() => {
  cleanup();
});

test("says that a better model fails less often than the average car", () => {
  const rav4: OverallComparison = {
    failedVehicles: 971,
    expectedFailedVehicles: 1250.15,
    ratio: 0.7767,
    lower: 0.7286,
    upper: 0.8271,
    comparison: "BETTER",
  };

  const { container } = render(<VerdictSentence name="TOYOTA RAV4" overall={rav4} />);

  const sentence = container.textContent;
  expect(sentence).toBe(
    "The TOYOTA RAV4 fails its periodic inspection 22% less often than the average car of the same age.",
  );
  const emphasis = screen.getByText("22% less often");
  expect(emphasis.tagName).toBe("STRONG");
});

test("says that a worse model fails more often than the average car", () => {
  const focus: OverallComparison = {
    failedVehicles: 2866,
    expectedFailedVehicles: 2458.11,
    ratio: 1.1659,
    lower: 1.1236,
    upper: 1.2094,
    comparison: "WORSE",
  };

  const { container } = render(<VerdictSentence name="FORD FOCUS" overall={focus} />);

  const sentence = container.textContent;
  expect(sentence).toBe(
    "The FORD FOCUS fails its periodic inspection 17% more often than the average car of the same age.",
  );
  const emphasis = screen.getByText("17% more often");
  expect(emphasis.tagName).toBe("STRONG");
});

test("says that an about average model fails about as often as the average car", () => {
  const saabNineFive: OverallComparison = {
    failedVehicles: 306,
    expectedFailedVehicles: 294.63,
    ratio: 1.0386,
    lower: 0.9255,
    upper: 1.1617,
    comparison: "ABOUT_AVERAGE",
  };

  const { container } = render(<VerdictSentence name="SAAB 9-5" overall={saabNineFive} />);

  const sentence = container.textContent;
  expect(sentence).toBe(
    "The SAAB 9-5 fails its periodic inspection about as often as the average car of the same age.",
  );
  const emphasis = screen.getByText("about as often");
  expect(emphasis.tagName).toBe("STRONG");
});
