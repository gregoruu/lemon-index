import type { AgeFailureRate } from "@/lib/api/models";

export type CurveSize = {
  width: number;
  height: number;
  highestRate: number;
};

export type CurvePoint = {
  x: number;
  y: number;
};

const oldestAge = 30;

export function shownAges(ages: AgeFailureRate[]): AgeFailureRate[] {
  return ages.filter(({ age }) => age <= oldestAge);
}

export function gridRates(ages: AgeFailureRate[]): number[] {
  const step = 0.1;
  const highest = Math.max(...ages.map(({ failureRate }) => failureRate));
  const steps = Math.floor(highest / step + 1);
  return Array.from({ length: steps + 1 }, (_, index) => index * step);
}

export function pointAt(ages: AgeFailureRate[], position: number, size: CurveSize): CurvePoint {
  const lastIndex = ages.length - 1;
  const index = Math.min(lastIndex, Math.max(0, position));
  const before = ages[Math.floor(index)].failureRate;
  const after = ages[Math.ceil(index)].failureRate;
  const failureRate = before + (after - before) * (index % 1);
  const x = lastIndex === 0 ? 0 : (index / lastIndex) * size.width;
  return { x, y: heightOf(failureRate, size) };
}

export function heightOf(failureRate: number, { height, highestRate }: CurveSize): number {
  return height - (failureRate / highestRate) * height;
}

export function linePath(ages: AgeFailureRate[], size: CurveSize): string {
  const points = ages.map((_, index) => pointAt(ages, index, size));
  return points.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
}

export function areaPath(ages: AgeFailureRate[], size: CurveSize): string {
  return `${linePath(ages, size)}V${size.height}H0Z`;
}
