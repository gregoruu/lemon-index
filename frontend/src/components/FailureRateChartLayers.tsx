"use client";

import { usePlotArea, useXAxisScale, useYAxisScale, ZIndexLayer } from "recharts";
import type { Generation } from "@/lib/api/models";
import type { YearSpan } from "@/lib/registrationYears";

type YearMarksProps = {
  spans: YearSpan[];
  narrow: boolean;
};

export function YearMarks({ spans, narrow }: YearMarksProps) {
  const crowded = spans.length > 16;
  const radius = crowded ? 3 : 4.5;
  const showDots = !(crowded && narrow);
  return (
    <ZIndexLayer zIndex={450}>
      {spans.map((span) => {
        const joined = span.from < span.to;
        if (joined) {
          return <JoinedYearsMark key={span.to} span={span} />;
        }
        return showDots && <YearDot key={span.to} span={span} radius={radius} />;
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

export function LoneYear({ spans }: { spans: YearSpan[] }) {
  const [span] = spans;
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const x = xScale?.(span.to);
  const top = yScale?.(span.rate.upper);
  const bottom = yScale?.(span.rate.lower);
  const averageY = yScale?.(span.rate.averageFailureRate);
  const lone = spans.length === 1 && span.from === span.to;
  if (!lone || x === undefined || top === undefined || bottom === undefined) {
    return null;
  }
  const halfWidth = 24;
  return (
    <>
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
    </>
  );
}

export function GenerationHighlight({ generation }: { generation: Generation }) {
  const xScale = useXAxisScale();
  const plotArea = usePlotArea();
  if (!xScale || !plotArea) {
    return null;
  }
  const { fromYear, toYear = Infinity } = generation;
  const plotEnd = plotArea.x + plotArea.width;
  const start = Math.min(xScale(fromYear - 0.5) ?? plotEnd, plotEnd);
  const lastYearEnd = Number.isFinite(toYear) ? xScale(toYear + 0.5) : undefined;
  const end = Math.max(lastYearEnd ?? plotEnd, start);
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
            x={plotArea.x}
            y={plotArea.y - markSpace}
            width={Math.max(0, start - plotArea.x)}
            height={height}
          />
          <rect
            x={end}
            y={plotArea.y - markSpace}
            width={Math.max(0, plotEnd - end)}
            height={height}
          />
        </g>
      </ZIndexLayer>
    </>
  );
}
