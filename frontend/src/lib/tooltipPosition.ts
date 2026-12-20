export type Point = { x: number; y: number };

export type Size = { width: number; height: number };

export function tooltipPosition(pointer: Point, tooltip: Size, viewport: Size): Point {
  const x = coordinate(pointer.x, tooltip.width, viewport.width);
  const y = coordinate(pointer.y, tooltip.height, viewport.height);
  return { x, y };
}

function coordinate(pointer: number, tooltipLength: number, viewportLength: number): number {
  const gap = 14;
  const margin = 8;
  const furthest = viewportLength - tooltipLength - margin;
  let start = pointer + gap;
  if (start > furthest) {
    start = pointer - gap - tooltipLength;
  }
  const notPastTheEnd = Math.min(start, furthest);
  return Math.max(margin, notPastTheEnd);
}
