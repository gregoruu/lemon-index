import type { BodyShape } from "@/lib/car/bodyShape";

export type OutlinePoint = [x: number, y: number];

export type BodyOutline = {
  lower: OutlinePoint[];
  upper: OutlinePoint[];
  bottom: number;
  belt: number;
  halfWidth: number;
  wheels: [rear: number, front: number];
  wheelRadius: number;
  windscreen: [from: number, to: number];
  rearWindow: [from: number, to: number];
  pillars: number[];
  seatRows: number[];
};

const outlines: Record<BodyShape, BodyOutline> = {
  hatchback: {
    lower: [[-2.1, 0.62], [-2.05, 0.92], [-1.9, 0.99], [0.95, 0.97], [1.5, 0.9], [1.95, 0.78], [2.08, 0.66], [2.12, 0.55]],
    upper: [[-2, 0.98], [-1.62, 1.34], [-1.4, 1.42], [-0.4, 1.47], [0.15, 1.43], [0.35, 1.35], [1.02, 0.96]],
    bottom: 0.23,
    belt: 0.965,
    halfWidth: 0.89,
    wheels: [-1.3, 1.3],
    wheelRadius: 0.33,
    windscreen: [0.3, 0.98],
    rearWindow: [-1.93, -1.5],
    pillars: [-0.32, -1.22],
    seatRows: [-0.1, -0.95],
  },
  sedan: {
    lower: [[-2.42, 0.62], [-2.38, 0.88], [-2.25, 0.98], [-1.7, 1], [0.95, 0.96], [1.6, 0.89], [2.15, 0.77], [2.28, 0.65], [2.32, 0.54]],
    upper: [[-1.95, 0.99], [-1.3, 1.35], [-1, 1.41], [-0.35, 1.44], [0.15, 1.41], [0.35, 1.34], [1.08, 0.95]],
    bottom: 0.22,
    belt: 0.96,
    halfWidth: 0.9,
    wheels: [-1.4, 1.4],
    wheelRadius: 0.33,
    windscreen: [0.3, 1.04],
    rearWindow: [-1.88, -1.18],
    pillars: [-0.32, -1.14],
    seatRows: [-0.1, -0.95],
  },
  estate: {
    lower: [[-2.42, 0.62], [-2.38, 0.9], [-2.28, 0.99], [0.95, 0.96], [1.6, 0.89], [2.15, 0.77], [2.28, 0.65], [2.32, 0.54]],
    upper: [[-2.38, 0.98], [-2.08, 1.36], [-1.95, 1.42], [-0.9, 1.48], [-0.35, 1.48], [0.15, 1.43], [0.35, 1.35], [1.08, 0.95]],
    bottom: 0.22,
    belt: 0.96,
    halfWidth: 0.9,
    wheels: [-1.4, 1.4],
    wheelRadius: 0.33,
    windscreen: [0.3, 1.04],
    rearWindow: [-2.33, -2.05],
    pillars: [-0.32, -1.2, -1.95],
    seatRows: [-0.1, -0.95],
  },
  suv: {
    lower: [[-2.2, 0.75], [-2.17, 1.02], [-2.08, 1.13], [0.95, 1.11], [1.55, 1.06], [2.08, 0.95], [2.2, 0.82], [2.25, 0.68]],
    upper: [[-2.14, 1.12], [-1.88, 1.54], [-1.74, 1.62], [-0.8, 1.69], [-0.25, 1.69], [0.2, 1.64], [0.4, 1.56], [1.05, 1.1]],
    bottom: 0.34,
    belt: 1.105,
    halfWidth: 0.94,
    wheels: [-1.34, 1.36],
    wheelRadius: 0.38,
    windscreen: [0.35, 1.01],
    rearWindow: [-2.1, -1.85],
    pillars: [-0.3, -1.15, -1.78],
    seatRows: [-0.1, -0.95],
  },
  van: {
    lower: [[-2.34, 0.75], [-2.32, 1.04], [-2.27, 1.12], [1.35, 1.1], [1.75, 1.04], [2.1, 0.9], [2.22, 0.74], [2.26, 0.6]],
    upper: [[-2.32, 1.11], [-2.17, 1.7], [-2.05, 1.8], [-0.8, 1.86], [0.3, 1.84], [0.65, 1.79], [0.85, 1.69], [1.6, 1.09]],
    bottom: 0.27,
    belt: 1.095,
    halfWidth: 0.95,
    wheels: [-1.42, 1.48],
    wheelRadius: 0.35,
    windscreen: [0.8, 1.55],
    rearWindow: [-2.29, -2.15],
    pillars: [0.12, -0.9, -2.02],
    seatRows: [0.3, -0.6, -1.4],
  },
};

export function bodyOutline(shape: BodyShape): BodyOutline {
  return outlines[shape];
}

export function heightAt(points: OutlinePoint[], x: number): number {
  const next = points.findIndex((point) => x <= point[0]);
  if (next === 0) {
    return points[0][1];
  }
  if (next === -1) {
    return points[points.length - 1][1];
  }
  const [fromX, fromY] = points[next - 1];
  const [toX, toY] = points[next];
  const part = (x - fromX) / (toX - fromX);
  const rounded = (part + smooth(part)) / 2;
  return fromY + (toY - fromY) * rounded;
}

export function bottomAt(outline: BodyOutline, x: number): number {
  const { bottom, wheels, wheelRadius } = outline;
  const archRadius = wheelRadius + 0.055;
  const front = lengthRange(outline)[1];
  const bumperRise = 0.12 * smooth((Math.abs(x) - front + 0.27) / 0.28);
  let height = bottom + bumperRise;
  for (const wheel of wheels) {
    const distance = Math.abs(x - wheel);
    if (distance < archRadius) {
      const arch = wheelRadius + Math.sqrt(archRadius ** 2 - distance ** 2);
      height = Math.max(height, arch);
    }
  }
  return height;
}

export function halfWidthAt(outline: BodyOutline, x: number): number {
  const [rear, front] = lengthRange(outline);
  const end = x < 0 ? rear : front;
  const towardsEnd = Math.abs(x / end);
  return outline.halfWidth - 0.2 * towardsEnd ** 7;
}

export function lengthRange({ lower }: BodyOutline): [rear: number, front: number] {
  return [lower[0][0], lower[lower.length - 1][0]];
}

function smooth(value: number): number {
  const part = Math.min(1, Math.max(0, value));
  return part * part * (3 - 2 * part);
}
