"use client";

import { Label, usePlotArea, XAxis } from "recharts";
import { oldestTickText, yearDomain, yearTicks, type YearSpan } from "@/lib/model/registrationYears";
import { strings } from "@/strings";

export function YearAxis({ spans }: { spans: YearSpan[] }) {
  const plotArea = usePlotArea();
  const plotWidth = plotArea?.width ?? 0;
  const oldestText = oldestTickText(spans[0], plotWidth);
  return (
    <XAxis
      dataKey="year"
      type="number"
      reversed
      domain={yearDomain(spans)}
      ticks={yearTicks(spans, plotWidth)}
      interval={0}
      stroke="var(--color-chart-axis)"
      tick={<YearTick oldest={spans[0]} oldestText={oldestText} />}
      tickLine={false}
    >
      <Label
        value={strings.registrationYears.axis}
        position="bottom"
        fill="var(--color-ink-secondary)"
        fontSize={12}
      />
    </XAxis>
  );
}

type YearTickProps = {
  oldest: YearSpan;
  oldestText: string | undefined;
  x?: number;
  y?: number;
  payload?: { value: number };
};

function YearTick({ oldest, oldestText, x = 0, y = 0, payload }: YearTickProps) {
  const year = payload?.value ?? 0;
  const text = year <= oldest.to && oldestText ? oldestText : year;
  return (
    <text
      x={x}
      y={y}
      dy="0.8em"
      textAnchor="middle"
      fontSize={12}
      fill="var(--color-ink-secondary)"
      className="year-tick"
    >
      {text}
    </text>
  );
}
