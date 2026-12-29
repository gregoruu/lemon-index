import { expect, test } from "vitest";
import { directionTo } from "@/lib/car/carView";
import { storyPose } from "./faultStory";

const groupCodes = ["4", "1", "8"];

test("starts with the first fault group and ends with the last", () => {
  const start = storyPose(groupCodes, 0);
  const end = storyPose(groupCodes, 1);

  expect(start.direction).toEqual(directionTo("4"));
  expect(start.highlights["4"]).toBe(1);
  expect(end.direction).toEqual(directionTo("8"));
  expect(end.highlights).toEqual({ "8": 1 });
});

test("stands still in the middle of a step", () => {
  const { direction, highlights } = storyPose(groupCodes, 0.5);

  expect(direction).toEqual(directionTo("1"));
  expect(highlights["1"]).toBe(1);
});

test("highlights both fault groups halfway between two steps", () => {
  const { highlights } = storyPose(groupCodes, 1 / 3);

  expect(highlights["4"]).toBeCloseTo(0.5);
  expect(highlights["1"]).toBeCloseTo(0.5);
});
