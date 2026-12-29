import type { BufferGeometry } from "three";
import { expect, test } from "vitest";
import { bodyOutline, bottomAt, heightAt } from "./bodyOutline";
import { type CarPart, carParts } from "./carParts";

const shapes = ["hatchback", "sedan", "estate", "suv", "van"] as const;

function heightOf(parts: CarPart[]): number {
  const heights = parts.map(({ geometry }) => boxOf(geometry).max.y);
  return Math.max(...heights);
}

function boxOf(geometry: BufferGeometry) {
  geometry.computeBoundingBox();
  const { boundingBox } = geometry;
  if (!boundingBox) {
    throw new Error("The geometry has no points");
  }
  return boundingBox;
}

test("gives every fault group a part on every body shape", () => {
  for (const shape of shapes) {
    const parts = carParts(bodyOutline(shape));
    const groupCodes = new Set(parts.map((part) => part.groupCode));

    expect([...groupCodes].sort()).toEqual(["0", "1", "2", "3", "4", "5", "6", "7", "8"]);
  }
});

test("draws parts without broken points", () => {
  for (const shape of shapes) {
    for (const { geometry } of carParts(bodyOutline(shape))) {
      const { min, max } = boxOf(geometry);
      const edges = [...min.toArray(), ...max.toArray()];

      expect(edges.every(Number.isFinite)).toBe(true);
    }
  }
});

test("stands every car on the ground", () => {
  for (const shape of shapes) {
    const parts = carParts(bodyOutline(shape));
    const lowest = Math.min(...parts.map(({ geometry }) => boxOf(geometry).min.y));

    expect(lowest).toBeCloseTo(0, 2);
  }
});

test("makes a van taller than an SUV and an SUV taller than a sedan", () => {
  const [sedan, suv, van] = (["sedan", "suv", "van"] as const).map((shape) =>
    heightOf(carParts(bodyOutline(shape))),
  );

  expect(van).toBeGreaterThan(suv);
  expect(suv).toBeGreaterThan(sedan);
});

test("cuts the body open above the wheels", () => {
  const outline = bodyOutline("hatchback");
  const [, frontWheel] = outline.wheels;

  expect(bottomAt(outline, frontWheel)).toBeGreaterThan(outline.wheelRadius * 2);
  expect(bottomAt(outline, 0)).toBeCloseTo(outline.bottom);
});

test("keeps the height of the first and last point outside the outline", () => {
  const points: [number, number][] = [[0, 1], [2, 3]];

  expect(heightAt(points, -1)).toBe(1);
  expect(heightAt(points, 1)).toBe(2);
  expect(heightAt(points, 5)).toBe(3);
});
