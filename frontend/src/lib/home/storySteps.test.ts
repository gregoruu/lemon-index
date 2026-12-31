import { expect, test } from "vitest";
import { shownStep } from "./storySteps";

test("gives the step at the middle of the screen", () => {
  expect(shownStep(5, 0)).toBe(0);
  expect(shownStep(5, 0.5)).toBe(2);
  expect(shownStep(5, 1)).toBe(4);
});
