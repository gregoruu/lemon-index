"use client";

import { useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Label,
  Line,
  Tooltip,
  XAxis,
  YAxis,
  usePlotArea,
} from "recharts";
import { ActiveAgeBandListener } from "@/components/ActiveAgeBandListener";
import { LoneYear, GenerationHighlight, YearMarks } from "@/components/FailureRateChartLayers";
import { FailureRateTooltip } from "@/components/FailureRateTooltip";
import { YearTick } from "@/components/YearTick";
import { useNarrowScreen } from "@/hooks/useNarrowScreen";
import type { Generation, RegistrationYearFailureRate } from "@/lib/api/models";
import { chartPoints, percentTicks, type ChartPoint } from "@/lib/failureRateChart";
import { formatWholePercent } from "@/lib/format";
import { yearDomain, yearSpans, yearTicks } from "@/lib/registrationYears";
import { strings } from "@/strings";

type FailureRateChartProps = {
  registrationYears: RegistrationYearFailureRate[];
  modelName: string;
  generation?: Generation;
};

export function FailureRateChart({ registrationYears, modelName, generation }: FailureRateChartProps) {
  const texts = strings.registrationYears;
  const narrow = useNarrowScreen();
  const spans = yearSpans(registrationYears);
  const points = chartPoints(spans);
  const ticks = percentTicks(registrationYears);
  const highestTick = ticks[ticks.length - 1];
  const axisTick = { fill: "var(--color-ink-secondary)", fontSize: 12 };
  const [activeYear, setActiveYear] = useState<string>();
  const announcement = announcementFor(points, activeYear);
  return (
    <>
      <ComposedChart
        responsive
        aria-label={texts.chartLabel(modelName)}
        data={points}
        margin={{ top: 26, right: narrow ? 6 : 14, bottom: 20, left: 0 }}
        style={{ width: "100%", height: "100%" }}
      >
        <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
        <XAxis
          dataKey="year"
          type="number"
          domain={yearDomain(spans)}
          ticks={yearTicks(spans, narrow ? 6 : 22)}
          interval={0}
          stroke="var(--color-chart-axis)"
          tick={<YearTick oldest={spans[0]} narrow={narrow} />}
          tickLine={false}
        >
          <Label
            value={texts.axis}
            position="bottom"
            fill="var(--color-ink-secondary)"
            fontSize={12}
          />
        </XAxis>
        <YAxis
          width={42}
          domain={[0, highestTick]}
          ticks={ticks}
          tickFormatter={formatWholePercent}
          tick={axisTick}
          axisLine={false}
          tickLine={false}
        >
          <Label
            value={strings.failureRateChart.yAxis}
            position={{ x: 6, y: -16 }}
            textAnchor="start"
            fill="var(--color-ink-secondary)"
            fontSize={12}
          />
        </YAxis>
        <YearTooltip modelName={modelName} />
        <Area
          className="confidence-band"
          type="monotone"
          dataKey="confidenceInterval"
          fill="var(--color-chart-band)"
          fillOpacity={1}
          stroke="none"
          activeDot={false}
          isAnimationActive={false}
        />
        <Line
          className="average-line"
          dataKey="averageFailureRate"
          type="monotone"
          stroke="var(--color-chart-average)"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 5, fill: "var(--color-chart-average)", stroke: "white", strokeWidth: 2 }}
          isAnimationActive={false}
        />
        <Line
          className="model-line"
          dataKey="failureRate"
          type="monotone"
          stroke="var(--color-chart-model)"
          strokeWidth={2.25}
          dot={false}
          activeDot={{ r: 6, fill: "var(--color-chart-model)", stroke: "white", strokeWidth: 2 }}
          isAnimationActive={false}
        />
        <LoneYear spans={spans} />
        <YearMarks spans={spans} narrow={narrow} />
        {generation && <GenerationHighlight generation={generation} />}
        <ActiveAgeBandListener onChange={setActiveYear} />
      </ComposedChart>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}

function announcementFor(points: ChartPoint[], activeYear: string | undefined): string {
  const activePoint = points.find((point) => `${point.year}` === activeYear);
  if (!activePoint) {
    return "";
  }
  return activePoint.tooltip.announcement;
}

function YearTooltip({ modelName }: { modelName: string }) {
  const plotArea = usePlotArea();
  const tooltipWidth = 288;
  const plotTooNarrow = plotArea !== undefined && plotArea.width < tooltipWidth;
  const chartLeftEdge = { x: 0 };
  const position = plotTooNarrow ? chartLeftEdge : undefined;
  return (
    <Tooltip
      content={<FailureRateTooltip name={modelName} />}
      cursor={{ stroke: "var(--color-chart-axis)" }}
      position={position}
      isAnimationActive={false}
    />
  );
}
