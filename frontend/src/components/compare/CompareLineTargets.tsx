"use client";

import { useRef, type MouseEvent } from "react";
import { Curve, ZIndexLayer } from "recharts";
import { useCurvePoints } from "@/components/compare/CompareLines";
import type { PlacedCar } from "@/lib/compare/compare";
import { nearestLine, type Point } from "@/lib/compare/compareChart";
import { loneYears } from "@/lib/model/registrationYears";

type CompareLineTargetsProps = {
  placedCars: PlacedCar[];
  onPick: (slot: number) => void;
};

export function CompareLineTargets({ placedCars, onPick }: CompareLineTargetsProps) {
  const groupRef = useRef<SVGGElement>(null);
  const curvePoints = useCurvePoints();

  function pickNearest(event: MouseEvent) {
    const group = groupRef.current;
    const chart = group?.ownerSVGElement?.getBoundingClientRect();
    if (!group || !chart) {
      return;
    }
    const click = { x: event.clientX - chart.left, y: event.clientY - chart.top };
    const paths = [...group.querySelectorAll("path")];
    const drawnPaths = paths.filter((path) => path.getAttribute("d"));
    const lines = drawnPaths.map((path) => ({
      slot: Number(path.dataset.slot),
      points: pointsAlong(path),
    }));
    const slot = nearestLine(lines, click);
    if (slot !== undefined) {
      onPick(slot);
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
          const points = curvePoints(car.spans, (point) => point.failureRate);
          const lonePoints = curvePoints(loneYears(car.spans), (point) => point.failureRate);
          const drawnLonePoints = lonePoints.filter(({ y }) => y !== null);
          return (
            <g key={slot}>
              <Curve type="monotone" layout="horizontal" points={points} data-slot={slot} />
              {drawnLonePoints.map(({ x, y }) => (
                <path key={x} d={`M${x},${y}h0.01`} data-slot={slot} />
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
