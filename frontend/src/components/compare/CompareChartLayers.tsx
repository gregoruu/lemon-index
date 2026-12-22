"use client";

import { usePlotArea, useXAxisScale, useYAxisScale, ZIndexLayer } from "recharts";
import { carColor, carMarkPath } from "@/lib/carMark";
import type { Car, PlacedCar } from "@/lib/compare";
import { clearOfLines, endLabelText, spreadApart, textWidth, type Point } from "@/lib/compareChart";
import { loneYears, type YearSpan } from "@/lib/registrationYears";
import { strings } from "@/strings";

type CarYearMarksProps = {
  slot: number;
  spans: YearSpan[];
  opacity: number;
};

export function CarYearMarks({ slot, spans, opacity }: CarYearMarksProps) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const plotArea = usePlotArea();
  if (!xScale || !yScale || !plotArea) {
    return null;
  }
  const yearWidth = Math.abs((xScale(1) ?? 0) - (xScale(0) ?? 0));
  const radius = markRadius(yearWidth);
  const lone = loneYears(spans);
  return (
    <ZIndexLayer zIndex={450}>
      <g opacity={opacity}>
        {spans.map((span) => {
          const y = yScale(span.rate.failureRate);
          const joined = span.from < span.to;
          if (joined) {
            return (
              <line
                key={span.to}
                className="car-joined-years"
                x1={xScale(span.from)}
                x2={xScale(span.to)}
                y1={y}
                y2={y}
                stroke={carColor(slot)}
                strokeWidth={5}
                strokeLinecap="round"
              />
            );
          }
          const tooDense = yearWidth < 9 && !lone.includes(span);
          return (
            !tooDense && (
              <path
                key={span.to}
                className="car-point"
                d={carMarkPath(slot, radius)}
                transform={`translate(${xScale(span.to)},${y})`}
                fill={carColor(slot)}
                stroke="white"
                strokeWidth={2}
                paintOrder="stroke"
              />
            )
          );
        })}
      </g>
    </ZIndexLayer>
  );
}

function markRadius(yearWidth: number): number {
  const smallest = 3.5;
  const largest = 6;
  return Math.min(Math.max(yearWidth / 7, smallest), largest);
}

export function LoneIntervals({ slot, spans }: { slot: number; spans: YearSpan[] }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const markerWidth = 16;
  return loneYears(spans).map(({ to, rate }) => {
    const x = xScale?.(to);
    const top = yScale?.(rate.upper);
    const bottom = yScale?.(rate.lower);
    if (x === undefined || top === undefined || bottom === undefined) {
      return null;
    }
    return (
      <rect
        key={to}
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

export function LoneAverages({ spans }: { spans: YearSpan[] }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const markerWidth = 32;
  return loneYears(spans).map(({ to, rate }) => {
    const x = xScale?.(to);
    const y = yScale?.(rate.averageFailureRate);
    if (x === undefined || y === undefined) {
      return null;
    }
    return (
      <line
        key={to}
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
  year: number;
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
    const lineEnd = xScale(label.year) ?? 0;
    const textSpace = textWidth(label.text, fontSize);
    const width = label.slot === undefined ? textSpace : markSpace + textSpace;
    const box = { x: lineEnd + lineSpace, y: yScale(label.rate) ?? 0, width };
    const otherCars = placedCars.filter(({ slot }) => slot !== label.slot);
    const otherLines = otherCars.flatMap(({ car }) => pointsOfLine(car, xScale, yScale));
    return label.slot === undefined ? box : clearOfLines(box, otherLines);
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

type Scale = (value: number) => number | undefined;

function pointsOfLine(car: Car, xScale: Scale, yScale: Scale): Point[] {
  const corners = car.spans.flatMap(({ from, to, rate }) => {
    const y = yScale(rate.failureRate) ?? 0;
    return [
      { x: xScale(from) ?? 0, y },
      { x: xScale(to) ?? 0, y },
    ];
  });
  return corners.flatMap((corner, index) => {
    const next = corners[index + 1] ?? corner;
    const quarters = [0, 0.25, 0.5, 0.75];
    return quarters.map((part) => ({
      x: corner.x + (next.x - corner.x) * part,
      y: corner.y + (next.y - corner.y) * part,
    }));
  });
}

function endLabels(
  { slot, car }: PlacedCar,
  chosenCars: Car[],
  withAverage: boolean,
  narrow: boolean,
): EndLabel[] {
  const oldest = car.spans.at(0);
  if (!oldest) {
    return [];
  }
  const { from: year, rate } = oldest;
  const longest = narrow ? 9 : 17;
  const text = endLabelText(car, chosenCars, longest);
  const carLabel = { slot, text, year, rate: rate.failureRate };
  if (!withAverage) {
    return [carLabel];
  }
  const averageText = narrow
    ? strings.compare.chart.averageCarNarrow
    : strings.failureRateChart.averageCarShort;
  return [carLabel, { text: averageText, year, rate: rate.averageFailureRate }];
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
