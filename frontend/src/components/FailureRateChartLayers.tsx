"use client";

import { usePlotArea, useXAxisScale, useYAxisScale, ZIndexLayer } from "recharts";
import type { Generation } from "@/lib/api/models";
import type { ChartYear } from "@/lib/failureRateChart";
import { loneYears, type YearSpan } from "@/lib/registrationYears";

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
        const joined = span.from < span.to;
        if (joined) {
          return <JoinedYearsMark key={span.to} span={span} />;
        }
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
      cx={xScale?.(span.to)}
      cy={yScale?.(span.rate.failureRate)}
      r={radius}
      fill="var(--color-chart-model)"
      stroke="white"
      strokeWidth={1.5}
    />
  );
}

function JoinedYearsMark({ span }: { span: YearSpan }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const y = yScale?.(span.rate.failureRate);
  return (
    <line
      className="joined-years"
      x1={xScale?.(span.from)}
      x2={xScale?.(span.to)}
      y1={y}
      y2={y}
      stroke="var(--color-chart-model)"
      strokeWidth={5}
      strokeLinecap="round"
    />
  );
}

export function LoneYears({ spans }: { spans: YearSpan[] }) {
  return loneYears(spans).map((span) => <LoneYear key={span.to} span={span} />);
}

function LoneYear({ span }: { span: YearSpan }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const x = xScale?.(span.to);
  const yearEnd = xScale?.(span.to + 0.5);
  const top = yScale?.(span.rate.upper);
  const bottom = yScale?.(span.rate.lower);
  const averageY = yScale?.(span.rate.averageFailureRate);
  if (x === undefined || yearEnd === undefined || top === undefined || bottom === undefined) {
    return null;
  }
  const halfWidth = Math.min(yearEnd - x, 24);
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

export function GenerationHighlight({ generation }: { generation: Generation }) {
  const xScale = useXAxisScale();
  const plotArea = usePlotArea();
  if (!xScale || !plotArea) {
    return null;
  }
  const { fromYear, toYear } = generation;
  const plotStart = plotArea.x;
  const plotEnd = plotStart + plotArea.width;
  const insidePlot = (x = plotEnd) => Math.min(Math.max(x, plotStart), plotEnd);
  const start = insidePlot(xScale(fromYear - 0.5));
  const end = insidePlot(toYear === undefined ? plotEnd : xScale(toYear + 0.5));
  const markSpace = 6;
  const height = plotArea.height + 2 * markSpace;
  return (
    <>
      <rect
        className="generation-years"
        x={start}
        y={plotArea.y}
        width={end - start}
        height={plotArea.height}
        fill="var(--color-ink)"
        fillOpacity={0.04}
      />
      <ZIndexLayer zIndex={500}>
        <g className="other-years" fill="white" fillOpacity={0.75} pointerEvents="none">
          <rect
            x={plotStart}
            y={plotArea.y - markSpace}
            width={start - plotStart}
            height={height}
          />
          <rect
            x={end}
            y={plotArea.y - markSpace}
            width={plotEnd - end}
            height={height}
          />
        </g>
      </ZIndexLayer>
    </>
  );
}
