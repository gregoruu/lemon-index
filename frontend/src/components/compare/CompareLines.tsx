"use client";

import { Curve, useXAxisScale, useYAxisScale } from "recharts";
import { carColor } from "@/lib/compare/carMark";
import type { PlacedCar } from "@/lib/compare/compare";
import { chartYears, type ChartPoint } from "@/lib/model/failureRateChart";
import type { YearSpan } from "@/lib/model/registrationYears";

type CurvePoint = {
  x: number | null;
  y: number | null;
};

export function useCurvePoints() {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  return (spans: YearSpan[], valueOf: (point: ChartPoint) => number): CurvePoint[] =>
    chartYears(spans).map((chartYear) => {
      const x = xScale?.(chartYear.year) ?? null;
      const y = chartYear.tooltip ? (yScale?.(valueOf(chartYear)) ?? null) : null;
      return { x, y };
    });
}

export function CarInterval({ placedCar, opacity }: { placedCar: PlacedCar; opacity: number }) {
  const curvePoints = useCurvePoints();
  const { slot, car } = placedCar;
  const upper = curvePoints(car.spans, (point) => point.confidenceInterval[1]);
  const lower = curvePoints(car.spans, (point) => point.confidenceInterval[0]);
  return (
    <Curve
      className="car-interval"
      type="monotone"
      layout="horizontal"
      points={upper}
      baseLine={lower}
      fill={carColor(slot)}
      fillOpacity={opacity}
      stroke="none"
    />
  );
}

export function AverageLine({ placedCar }: { placedCar: PlacedCar }) {
  const curvePoints = useCurvePoints();
  const points = curvePoints(placedCar.car.spans, (point) => point.averageFailureRate);
  return (
    <Curve
      className="average-line"
      type="monotone"
      layout="horizontal"
      points={points}
      fill="none"
      stroke="var(--color-chart-average)"
      strokeWidth={1.5}
    />
  );
}

export function CarLine({ placedCar, opacity }: { placedCar: PlacedCar; opacity: number }) {
  const curvePoints = useCurvePoints();
  const { slot, car } = placedCar;
  const points = curvePoints(car.spans, (point) => point.failureRate);
  return (
    <Curve
      className="car-line"
      type="monotone"
      layout="horizontal"
      points={points}
      fill="none"
      stroke={carColor(slot)}
      strokeOpacity={opacity}
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  );
}
