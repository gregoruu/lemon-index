"use client";

import { useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Label,
  Line,
  Tooltip,
  YAxis,
  usePlotArea,
} from "recharts";
import { ActiveAgeBandListener } from "@/components/ActiveAgeBandListener";
import {
  GenerationHighlight,
  LoneYears,
  YearCursor,
  YearMarks,
} from "@/components/FailureRateChartLayers";
import { FailureRateTooltip } from "@/components/FailureRateTooltip";
import { YearAxis } from "@/components/YearAxis";
import { useNarrowScreen } from "@/hooks/useNarrowScreen";
import type { Generation, RegistrationYearFailureRate } from "@/lib/api/models";
import { chartYears, percentTicks, type ChartYear } from "@/lib/failureRateChart";
import { formatWholePercent } from "@/lib/format";
import { yearSpans } from "@/lib/registrationYears";
import { strings } from "@/strings";

type FailureRateChartProps = {
  registrationYears: RegistrationYearFailureRate[];
  modelName: string;
  generations: Generation[];
  generation?: Generation;
};

export function FailureRateChart({
  registrationYears,
  modelName,
  generations,
  generation,
}: FailureRateChartProps) {
  const texts = strings.registrationYears;
  const narrow = useNarrowScreen();
  const spans = yearSpans(registrationYears, generations);
  const years = chartYears(spans);
  const ticks = percentTicks(registrationYears);
  const highestTick = ticks[ticks.length - 1];
  const axisTick = { fill: "var(--color-ink-secondary)", fontSize: 12 };
  const [activeYear, setActiveYear] = useState<string>();
  const announcement = announcementFor(years, activeYear);
  return (
    <>
      <ComposedChart
        responsive
        aria-label={texts.chartLabel(modelName)}
        data={years}
        margin={{ top: 26, right: narrow ? 6 : 14, bottom: 20, left: 0 }}
        style={{ width: "100%", height: "100%" }}
      >
        <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
        <YearAxis spans={spans} />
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
        <LoneYears spans={spans} />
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

function announcementFor(years: ChartYear[], activeYear: string | undefined): string {
  const active = years.find(({ year }) => `${year}` === activeYear);
  return active?.tooltip?.announcement ?? "";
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
      cursor={<YearCursor />}
      position={position}
      isAnimationActive={false}
    />
  );
}
