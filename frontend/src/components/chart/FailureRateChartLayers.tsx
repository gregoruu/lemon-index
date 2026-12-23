"use client";

import { useXAxisScale, useYAxisScale, ZIndexLayer } from "recharts";
import type { ChartYear } from "@/lib/model/failureRateChart";
import { loneYears, middleYear, type YearSpan } from "@/lib/model/registrationYears";

type YearMarksProps = {
  spans: YearSpan[];
  narrow: boolean;
};

export function YearMarks({ spans, narrow }: YearMarksProps) {
  const crowded = spans.length > 16;
  const radius = crowded ? 3 : 4.5;
  const showEveryDot = !(crowded && narrow);
  const lone = loneYears(spans);
  return (
    <ZIndexLayer zIndex={450}>
      {spans.map((span) => {
        const showDot = showEveryDot || lone.includes(span);
        return showDot && <YearDot key={span.to} span={span} radius={radius} />;
      })}
    </ZIndexLayer>
  );
}

function YearDot({ span, radius }: { span: YearSpan; radius: number }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  return (
    <circle
      className="year-dot"
      cx={xScale?.(middleYear(span))}
      cy={yScale?.(span.rate.failureRate)}
      r={radius}
      fill="var(--color-chart-model)"
      stroke="white"
      strokeWidth={1.5}
    />
  );
}

export function LoneYears({ spans }: { spans: YearSpan[] }) {
  return loneYears(spans).map((span) => <LoneYear key={span.to} span={span} />);
}

function LoneYear({ span }: { span: YearSpan }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const year = middleYear(span);
  const x = xScale?.(year);
  const yearEdge = xScale?.(year + 0.5);
  const top = yScale?.(span.rate.upper);
  const bottom = yScale?.(span.rate.lower);
  const averageY = yScale?.(span.rate.averageFailureRate);
  if (x === undefined || yearEdge === undefined || top === undefined || bottom === undefined) {
    return null;
  }
  const halfWidth = Math.min(Math.abs(yearEdge - x), 24);
  return (
    <g className="lone-year">
      <rect
        className="lone-interval"
        x={x - halfWidth}
        y={top}
        width={halfWidth * 2}
        height={bottom - top}
        rx={3}
        fill="var(--color-chart-band)"
      />
      <line
        x1={x - halfWidth}
        x2={x + halfWidth}
        y1={averageY}
        y2={averageY}
        stroke="var(--color-chart-average)"
        strokeWidth={2}
      />
    </g>
  );
}

type YearCursorProps = {
  points?: { x: number; y: number }[];
  payload?: { payload?: ChartYear }[];
};

export function YearCursor({ points, payload }: YearCursorProps) {
  const activeYear = payload?.[0]?.payload;
  if (!points || !activeYear?.tooltip) {
    return null;
  }
  const [top, bottom] = points;
  return (
    <line
      className="year-cursor"
      x1={top.x}
      x2={bottom.x}
      y1={top.y}
      y2={bottom.y}
      stroke="var(--color-chart-axis)"
      pointerEvents="none"
    />
  );
}
