import { expect, test } from "vitest";
import {
  carPose,
  convoyAtGate,
  convoysOnRoad,
  failingPlaces,
  openingSeconds,
  roadOf,
  stillSeconds,
} from "./convoy";

const road = roadOf(1280);
const gate = (road.width - road.carWidth) / 2;
const firstCar = { convoy: 0, place: 0, fails: false };
const secondsToGate = (gate + road.carWidth) / road.speed;

test("lets as many cars of twenty fail as the failure rate says", () => {
  expect(failingPlaces(0.106)).toHaveLength(2);
  expect(failingPlaces(0.276)).toHaveLength(6);
  expect(failingPlaces(0)).toHaveLength(0);
});

test("picks a different place for every failed car", () => {
  const places = failingPlaces(1);

  expect(new Set(places).size).toBe(20);
});

test("inspects a car when it reaches the gate", () => {
  const before = carPose(road, firstCar, secondsToGate - 0.1);
  const after = carPose(road, firstCar, secondsToGate + 0.1);

  expect(before.inspected).toBe(false);
  expect(after.inspected).toBe(true);
});

test("keeps a passed car on the road", () => {
  const pose = carPose(road, firstCar, secondsToGate + 3);

  expect(pose.y).toBe(0);
  expect(pose.rotation).toBe(0);
  expect(pose.opacity).toBe(1);
});

test("drops a failed car off the road after the gate", () => {
  const failedCar = { ...firstCar, fails: true };

  const atGate = carPose(road, failedCar, secondsToGate + 0.1);
  const falling = carPose(road, failedCar, secondsToGate + 1.6);
  const gone = carPose(road, failedCar, secondsToGate + 3);

  expect(atGate.y).toBe(0);
  expect(falling.y).toBeGreaterThan(0);
  expect(falling.rotation).toBeGreaterThan(0);
  expect(gone.opacity).toBe(0);
});

test("starts with the first convoy on the road", () => {
  expect(convoysOnRoad(road, openingSeconds(road))).toEqual([0]);
});

test("brings the next convoy to the gate and forgets the one that has left", () => {
  const later = 40;

  const convoys = convoysOnRoad(road, later);

  expect(convoyAtGate(road, openingSeconds(road))).toBe(0);
  expect(convoyAtGate(road, later)).toBeGreaterThan(1);
  expect(convoys).not.toContain(0);
  expect(convoys).toContain(convoyAtGate(road, later));
});

test("shows a falling car in the still picture", () => {
  const [firstToFail] = failingPlaces(0.05);
  const failedCar = { convoy: 0, place: firstToFail, fails: true };

  const pose = carPose(road, failedCar, stillSeconds(road));

  expect(pose.y).toBeGreaterThan(0);
  expect(pose.opacity).toBe(1);
});
