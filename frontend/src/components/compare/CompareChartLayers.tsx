"use client";

import { memo } from "react";
import { Curve, useXAxisScale, useYAxisScale } from "recharts";
import { carColor, carMarkPath } from "@/lib/carMark";
import { ageBandNames, type Car, type PlacedCar } from "@/lib/compare";
import { endLabelText, isLone, loneAgeBands, spreadApart, textWidth, type CompareRow } from "@/lib/compareChart";
import { strings } from "@/strings";

export const EveryModelLines = memo(function EveryModelLines({
  lines,
}: {
  lines: (number | null)[][];
}) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  if (!xScale || !yScale) {
    return null;
  }
  const xPositions = ageBandNames.map((name) => xScale(name, { position: "middle" }) ?? null);
  return (
    <g aria-hidden="true" className="every-model" stroke="var(--color-ink)" strokeOpacity={0.055}>
      {lines.map((line, lineIndex) => {
        const points = line.map((failureRate, index) => ({
          x: xPositions[index],
          y: failureRate === null ? null : (yScale(failureRate) ?? null),
        }));
        const lonePoints = points.filter((_, index) => isLone(line, index));
        return (
          <g key={lineIndex}>
            {lonePoints.length < bandCount(line) && (
              <Curve type="monotone" points={points} fill="none" />
            )}
            {lonePoints.map(({ x, y }) => (
              <circle
                key={x}
                cx={x ?? undefined}
                cy={y ?? undefined}
                r={1.5}
                stroke="none"
                fill="var(--color-ink)"
                fillOpacity={0.15}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
});

function bandCount(line: (number | null)[]): number {
  return line.filter((failureRate) => failureRate !== null).length;
}

export function LoneIntervals({ rows, slot }: { rows: CompareRow[]; slot: number }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const markerWidth = 16;
  return loneAgeBands(rows, slot).map((row) => {
    const [lower, upper] = row.cars[slot]?.confidenceInterval ?? [];
    const x = xScale?.(row.ageBand, { position: "middle" });
    const top = yScale?.(upper);
    const bottom = yScale?.(lower);
    if (x === undefined || top === undefined || bottom === undefined) {
      return null;
    }
    return (
      <rect
        key={row.ageBand}
        className="lone-interval"
        x={x - markerWidth / 2}
        y={top}
        width={markerWidth}
        height={bottom - top}
        rx={3}
        fill={carColor(slot)}
        fillOpacity={0.16}
      />
    );
  });
}

export function LoneAverages({ rows, slot }: { rows: CompareRow[]; slot: number }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const markerWidth = 32;
  return loneAgeBands(rows, slot).map((row) => {
    const averageRate = row.cars[slot]?.averageFailureRate;
    const x = xScale?.(row.ageBand, { position: "middle" });
    const y = yScale?.(averageRate);
    if (x === undefined || y === undefined) {
      return null;
    }
    return (
      <line
        key={row.ageBand}
        className="lone-average"
        x1={x - markerWidth / 2}
        x2={x + markerWidth / 2}
        y1={y}
        y2={y}
        stroke="var(--color-chart-average)"
        strokeWidth={2}
      />
    );
  });
}

type CompareEndLabelsProps = {
  placedCars: PlacedCar[];
  highlightedSlot: number | undefined;
  averageSlot: number | undefined;
  narrow: boolean;
};

type EndLabel = {
  text: string;
  ageBand: string;
  rate: number;
  slot?: number;
};

export function CompareEndLabels({
  placedCars,
  highlightedSlot,
  averageSlot,
  narrow,
}: CompareEndLabelsProps) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const chosenCars = placedCars.map(({ car }) => car);
  const labels = placedCars.flatMap((placedCar) => {
    const withAverage = placedCar.slot === averageSlot;
    return endLabels(placedCar, chosenCars, withAverage, narrow);
  });
  if (!xScale || !yScale) {
    return null;
  }
  const lineSpace = narrow ? 9 : 13;
  const markSpace = narrow ? 10 : 13;
  const fontSize = narrow ? 11 : 13;
  const boxes = labels.map((label) => {
    const lineEnd = xScale(label.ageBand, { position: "middle" }) ?? 0;
    const textSpace = textWidth(label.text, fontSize);
    const width = label.slot === undefined ? textSpace : markSpace + textSpace;
    return { x: lineEnd + lineSpace, y: yScale(label.rate) ?? 0, width };
  });
  const positions = spreadApart(boxes, 15);
  return labels.map((label, index) => {
    const faded = highlightedSlot !== undefined && label.slot !== highlightedSlot;
    return (
      <EndLabelText
        key={label.slot ?? "average"}
        label={label}
        x={boxes[index].x}
        y={positions[index]}
        markSpace={markSpace}
        fontSize={fontSize}
        faded={faded}
      />
    );
  });
}

function endLabels(
  { slot, car }: PlacedCar,
  chosenCars: Car[],
  withAverage: boolean,
  narrow: boolean,
): EndLabel[] {
  const lastAgeBand = car.ageBands.at(-1);
  if (!lastAgeBand) {
    return [];
  }
  const { ageBand, failureRate, averageFailureRate } = lastAgeBand;
  const longest = narrow ? 9 : 17;
  const text = endLabelText(car, chosenCars, longest);
  const carLabel = { slot, text, ageBand, rate: failureRate };
  if (!withAverage) {
    return [carLabel];
  }
  const averageText = narrow
    ? strings.compare.chart.averageCarNarrow
    : strings.failureRateChart.averageCarShort;
  return [carLabel, { text: averageText, ageBand, rate: averageFailureRate }];
}

type EndLabelTextProps = {
  label: EndLabel;
  x: number;
  y: number;
  markSpace: number;
  fontSize: number;
  faded: boolean;
};

function EndLabelText({ label, x, y, markSpace, fontSize, faded }: EndLabelTextProps) {
  const { slot } = label;
  const isCar = slot !== undefined;
  const markRadius = markSpace * 0.28;
  const textX = isCar ? x + markSpace : x;
  const strong = isCar && !faded;
  return (
    <g className="compare-end-label" opacity={isCar && faded ? 0.6 : 1}>
      {isCar && (
        <path
          d={carMarkPath(slot, markRadius)}
          transform={`translate(${x + 4},${y})`}
          fill={carColor(slot)}
        />
      )}
      <text
        x={textX}
        y={y}
        dy="0.32em"
        fontSize={fontSize}
        stroke="white"
        strokeWidth={4}
        strokeLinejoin="round"
        paintOrder="stroke"
        className={strong ? "fill-ink font-semibold" : "fill-ink-secondary"}
      >
        {label.text}
      </text>
    </g>
  );
}
