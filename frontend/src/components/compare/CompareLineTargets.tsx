"use client";

import { useRef, type MouseEvent } from "react";
import { Curve, useXAxisScale, useYAxisScale, ZIndexLayer } from "recharts";
import type { PlacedCar } from "@/lib/compare";
import { isLone, nearestLine, type CompareRow, type Point } from "@/lib/compareChart";

type CompareLineTargetsProps = {
  rows: CompareRow[];
  placedCars: PlacedCar[];
  onPick: (key: string) => void;
};

export function CompareLineTargets({ rows, placedCars, onPick }: CompareLineTargetsProps) {
  const groupRef = useRef<SVGGElement>(null);
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  if (!xScale || !yScale) {
    return null;
  }

  function pickNearest(event: MouseEvent) {
    const group = groupRef.current;
    const chart = group?.ownerSVGElement?.getBoundingClientRect();
    if (!group || !chart) {
      return;
    }
    const click = { x: event.clientX - chart.left, y: event.clientY - chart.top };
    const paths = [...group.querySelectorAll("path")];
    const lines = paths.map((path) => ({
      key: path.dataset.car ?? "",
      points: pointsAlong(path),
    }));
    const key = nearestLine(lines, click);
    if (key) {
      onPick(key);
    }
  }

  return (
    <ZIndexLayer zIndex={1000}>
      <g
        ref={groupRef}
        aria-hidden="true"
        className="line-targets cursor-pointer"
        fill="none"
        stroke="transparent"
        strokeWidth={28}
        strokeLinecap="round"
        strokeLinejoin="round"
        pointerEvents="stroke"
        onClick={pickNearest}
      >
        {placedCars.map(({ slot, car }) => {
          const rates = rows.map((row) => row.cars[slot]?.failureRate ?? null);
          const points = rows.map((row, index) => {
            const rate = rates[index];
            const x = xScale(row.ageBand, { position: "middle" }) ?? null;
            const y = rate === null ? null : (yScale(rate) ?? null);
            return { x, y };
          });
          const lonePoints = points.filter((_, index) => isLone(rates, index));
          return (
            <g key={car.key}>
              <Curve type="monotone" points={points} data-car={car.key} />
              {lonePoints.map(({ x, y }) => (
                <path key={x} d={`M${x},${y}h0.01`} data-car={car.key} />
              ))}
            </g>
          );
        })}
      </g>
    </ZIndexLayer>
  );
}

function pointsAlong(path: SVGPathElement): Point[] {
  const length = path.getTotalLength();
  const step = 3;
  const points: Point[] = [];
  for (let distance = 0; distance <= length; distance += step) {
    points.push(path.getPointAtLength(distance));
  }
  return points;
}
