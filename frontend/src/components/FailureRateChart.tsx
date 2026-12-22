"use client";

import { useEffect, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Label,
  Legend,
  Line,
  Tooltip,
  XAxis,
  YAxis,
  useActiveTooltipLabel,
  usePlotArea,
  useXAxisScale,
  useYAxisScale,
  type LegendPayload,
} from "recharts";
import type { AgeBandFailureRate } from "@/lib/api/models";
import {
  chartPoints,
  endLabelsFit,
  nameFitsEndLabel,
  percentTicks,
  type ChartPoint,
} from "@/lib/failureRateChart";
import { formatWholePercent } from "@/lib/format";
import { strings } from "@/strings";
import { FailureRateTooltip } from "./FailureRateTooltip";

type FailureRateChartProps = {
  ageBands: AgeBandFailureRate[];
  name: string;
};

export function FailureRateChart({ ageBands, name }: FailureRateChartProps) {
  const texts = strings.failureRateChart;
  const points = chartPoints(ageBands);
  const ticks = percentTicks(ageBands);
  const highestTick = ticks[ticks.length - 1];
  const label = texts.label(name);
  const singleAgeBand = points.length === 1;
  const [activeAgeBand, setActiveAgeBand] = useState<string>();
  const announcement = announcementFor(points, activeAgeBand);
  return (
    <div className="h-[clamp(360px,100svh_-_424px,620px)] w-full text-sm">
      <ComposedChart
        responsive
        aria-label={label}
        data={points}
        margin={{ top: 0, right: 120, bottom: 24, left: 0 }}
        style={{ width: "100%", height: "100%" }}
      >
        <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
        <XAxis
          dataKey="ageBand"
          scale="band"
          stroke="var(--color-chart-axis)"
          tick={{ fill: "var(--color-ink-secondary)", fontSize: 12 }}
          tickLine={false}
        >
          <Label
            value={texts.xAxis}
            position="bottom"
            fill="var(--color-ink-secondary)"
            fontSize={12}
          />
        </XAxis>
        <YAxis
          domain={[0, highestTick]}
          ticks={ticks}
          tickFormatter={formatWholePercent}
          tick={{ fill: "var(--color-ink-secondary)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        >
          <Label
            value={texts.yAxis}
            position={{ x: 8, y: -16 }}
            textAnchor="start"
            fill="var(--color-ink-secondary)"
            fontSize={12}
          />
        </YAxis>
        <Legend
          verticalAlign="top"
          align="left"
          wrapperStyle={{ paddingBottom: 32 }}
          itemSorter={legendOrder}
          formatter={legendText}
        />
        <AgeBandTooltip name={name} />
        <Area
          className="confidence-band"
          type="monotone"
          dataKey="confidenceInterval"
          name={texts.confidenceInterval}
          legendType="square"
          fill="var(--color-chart-band)"
          fillOpacity={1}
          stroke="none"
          activeDot={false}
          isAnimationActive={false}
        />
        <Line
          dataKey="averageFailureRate"
          type="monotone"
          name={texts.averageCar}
          stroke="var(--color-chart-average)"
          strokeWidth={2}
          dot={{ r: 3.5, fill: "var(--color-chart-average)", stroke: "white", strokeWidth: 2 }}
          activeDot={{ r: 5, fill: "var(--color-chart-average)", stroke: "white", strokeWidth: 2 }}
          isAnimationActive={false}
        />
        <Line
          dataKey="failureRate"
          type="monotone"
          name={name}
          stroke="var(--color-chart-model)"
          strokeWidth={2}
          dot={{
            className: "model-point",
            r: 5,
            fill: "var(--color-chart-model)",
            stroke: "white",
            strokeWidth: 2,
          }}
          activeDot={{ r: 7, fill: "var(--color-chart-model)", stroke: "white", strokeWidth: 2 }}
          isAnimationActive={false}
        />
        {singleAgeBand && <SingleAgeBandInterval point={points[0]} />}
        <EndLabels points={points} name={name} />
        <ActiveAgeBandListener onChange={setActiveAgeBand} />
      </ComposedChart>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

function announcementFor(points: ChartPoint[], activeAgeBand: string | undefined): string {
  const activePoint = points.find((point) => point.ageBand === activeAgeBand);
  if (!activePoint) {
    return "";
  }
  return activePoint.tooltip.announcement;
}

function ActiveAgeBandListener({ onChange }: { onChange: (ageBand: string | undefined) => void }) {
  const activeLabel = useActiveTooltipLabel();
  const activeAgeBand = activeLabel?.toString();
  useEffect(() => {
    onChange(activeAgeBand);
  }, [activeAgeBand, onChange]);
  return null;
}

function AgeBandTooltip({ name }: { name: string }) {
  const plotArea = usePlotArea();
  const tooltipWidth = 288;
  const plotTooNarrow = plotArea !== undefined && plotArea.width < tooltipWidth;
  const chartLeftEdge = { x: 0 };
  const position = plotTooNarrow ? chartLeftEdge : undefined;
  return (
    <Tooltip
      content={<FailureRateTooltip name={name} />}
      cursor={{ stroke: "var(--color-chart-axis)" }}
      position={position}
      isAnimationActive={false}
    />
  );
}

function legendOrder(item: LegendPayload): number {
  const order = ["failureRate", "confidenceInterval", "averageFailureRate"];
  const dataKey = String(item.dataKey);
  return order.indexOf(dataKey);
}

function legendText(value: string) {
  return <span className="text-ink-secondary">{value}</span>;
}

function EndLabels({ points, name }: { points: ChartPoint[]; name: string }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const lastPoint = points[points.length - 1];
  const x = xScale?.(lastPoint.ageBand, { position: "middle" });
  const modelY = yScale?.(lastPoint.failureRate);
  const averageY = yScale?.(lastPoint.averageFailureRate);
  if (x === undefined || modelY === undefined || averageY === undefined) {
    return null;
  }
  const linesApart = endLabelsFit(modelY, averageY);
  const nameFits = nameFitsEndLabel(name);
  if (!linesApart || !nameFits) {
    return null;
  }
  const labelX = x + 12;
  return (
    <g className="end-labels text-xs">
      <text x={labelX} y={modelY} dy="0.32em" className="fill-ink font-semibold">
        {name}
      </text>
      <text x={labelX} y={averageY} dy="0.32em" className="fill-ink-secondary">
        {strings.failureRateChart.averageCarShort}
      </text>
    </g>
  );
}

function SingleAgeBandInterval({ point }: { point: ChartPoint }) {
  const xScale = useXAxisScale();
  const yScale = useYAxisScale();
  const [lower, upper] = point.confidenceInterval;
  const x = xScale?.(point.ageBand, { position: "middle" });
  const top = yScale?.(upper);
  const bottom = yScale?.(lower);
  if (x === undefined || top === undefined || bottom === undefined) {
    return null;
  }
  const markerWidth = 16;
  const left = x - markerWidth / 2;
  const height = bottom - top;
  return (
    <rect
      className="confidence-marker"
      x={left}
      y={top}
      width={markerWidth}
      height={height}
      fill="var(--color-chart-band)"
    />
  );
}
