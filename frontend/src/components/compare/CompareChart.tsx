"use client";

import { useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Label,
  Line,
  Tooltip,
  XAxis,
  YAxis,
  type DotItemDotProps,
} from "recharts";
import { ActiveAgeBandListener } from "@/components/ActiveAgeBandListener";
import {
  CompareEndLabels,
  EveryModelLines,
  LoneAverages,
  LoneIntervals,
} from "@/components/compare/CompareChartLayers";
import { CompareLineTargets } from "@/components/compare/CompareLineTargets";
import { CompareTooltip } from "@/components/compare/CompareTooltip";
import { useNarrowScreen } from "@/hooks/useNarrowScreen";
import { carColor, carMarkPath } from "@/lib/carMark";
import { comparisonName, type CompareModel, type PlacedCar } from "@/lib/compare";
import { compareAnnouncement, compareRows, compareTicks, modelLine } from "@/lib/compareChart";
import { formatWholePercent } from "@/lib/format";
import { strings } from "@/strings";

type CompareChartProps = {
  models: CompareModel[];
  placedCars: PlacedCar[];
  highlightedSlot: number | undefined;
  averageSlot: number | undefined;
  onPickLine: (slot: number) => void;
};

export function CompareChart({
  models,
  placedCars,
  highlightedSlot,
  averageSlot,
  onPickLine,
}: CompareChartProps) {
  const narrow = useNarrowScreen();
  const rows = useMemo(() => compareRows(placedCars), [placedCars]);
  const lines = useMemo(() => models.map(modelLine), [models]);
  const ticks = useMemo(() => compareTicks(models, placedCars), [models, placedCars]);
  const [activeAgeBand, setActiveAgeBand] = useState<string>();
  const announcement = compareAnnouncement(placedCars, activeAgeBand);
  const highestTick = ticks[ticks.length - 1];
  const highlightedLast = placedCars.toSorted(
    (left, right) => Number(left.slot === highlightedSlot) - Number(right.slot === highlightedSlot),
  );
  const axisTick = { fill: "var(--color-ink-secondary)", fontSize: narrow ? 11 : 12 };
  const tooltipDetailed = !narrow && placedCars.length <= 3;
  const tooltipPosition = narrow ? { x: 0, y: 0 } : { y: 0 };
  return (
    <>
      <ComposedChart
        responsive
        aria-label={chartLabel(placedCars)}
        data={rows}
        margin={{ top: 30, right: narrow ? 68 : 84, bottom: 22, left: 0 }}
        style={{ width: "100%", height: "100%" }}
      >
        <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" />
        <XAxis
          dataKey="ageBand"
          scale="band"
          interval="equidistantPreserveStart"
          minTickGap={4}
          stroke="var(--color-chart-axis)"
          tick={axisTick}
          tickLine={false}
        >
          <Label
            value={strings.failureRateChart.xAxis}
            position="bottom"
            fill="var(--color-ink-secondary)"
            fontSize={12}
          />
        </XAxis>
        <YAxis
          width={narrow ? 38 : 48}
          domain={[0, highestTick]}
          allowDataOverflow
          ticks={ticks}
          tickFormatter={formatWholePercent}
          tick={axisTick}
          axisLine={false}
          tickLine={false}
        >
          <Label
            value={strings.failureRateChart.yAxis}
            position={{ x: 6, y: -18 }}
            textAnchor="start"
            fill="var(--color-ink-secondary)"
            fontSize={12}
          />
        </YAxis>
        <EveryModelLines lines={lines} />
        <Tooltip
          content={<CompareTooltip placedCars={placedCars} detailed={tooltipDetailed} />}
          cursor={{ stroke: "var(--color-chart-axis)" }}
          position={tooltipPosition}
          isAnimationActive={false}
          wrapperStyle={{ zIndex: 20 }}
        />
        {placedCars.map(({ slot }) => (
          <Area
            key={slot}
            type="monotone"
            dataKey={`cars[${slot}].confidenceInterval`}
            fill={carColor(slot)}
            fillOpacity={intervalOpacity(slot, highlightedSlot)}
            stroke="none"
            activeDot={false}
            animationDuration={500}
          />
        ))}
        {averageSlot !== undefined && (
          <Line
            className="average-line"
            dataKey={`cars[${averageSlot}].averageFailureRate`}
            type="monotone"
            stroke="var(--color-chart-average)"
            strokeWidth={2}
            strokeDasharray="2 5"
            strokeLinecap="round"
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        )}
        {highlightedLast.map(({ slot }) => {
          const opacity = lineOpacity(slot, highlightedSlot);
          return (
            <Line
              key={slot}
              dataKey={`cars[${slot}].failureRate`}
              type="monotone"
              stroke={carColor(slot)}
              strokeOpacity={opacity}
              strokeWidth={2.5}
              strokeLinecap="round"
              dot={(point: DotItemDotProps) => (
                <CarPoint
                  key={point.index}
                  point={point}
                  slot={slot}
                  radius={narrow ? 5 : 6}
                  opacity={opacity}
                />
              )}
              activeDot={false}
              animationDuration={500}
            />
          );
        })}
        {placedCars.map(({ slot }) => (
          <LoneIntervals key={slot} rows={rows} slot={slot} />
        ))}
        {averageSlot !== undefined && <LoneAverages rows={rows} slot={averageSlot} />}
        <CompareEndLabels
          placedCars={placedCars}
          highlightedSlot={highlightedSlot}
          averageSlot={averageSlot}
          narrow={narrow}
        />
        {placedCars.length > 1 && (
          <CompareLineTargets rows={rows} placedCars={placedCars} onPick={onPickLine} />
        )}
        <ActiveAgeBandListener onChange={setActiveAgeBand} />
      </ComposedChart>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}

function chartLabel(placedCars: PlacedCar[]): string {
  const texts = strings.compare.chart;
  if (placedCars.length === 0) {
    return texts.emptyLabel;
  }
  const names = comparisonName(placedCars.map(({ car }) => car));
  return texts.label(names);
}

function intervalOpacity(slot: number, highlightedSlot: number | undefined): number {
  if (highlightedSlot === undefined) {
    return 0.12;
  }
  return slot === highlightedSlot ? 0.18 : 0.03;
}

function lineOpacity(slot: number, highlightedSlot: number | undefined): number {
  const faded = highlightedSlot !== undefined && slot !== highlightedSlot;
  return faded ? 0.3 : 1;
}

type CarPointProps = {
  point: DotItemDotProps;
  slot: number;
  radius: number;
  opacity: number;
};

function CarPoint({ point, slot, radius, opacity }: CarPointProps) {
  const { cx, cy, value } = point;
  const hasRate = typeof value === "number";
  if (cx === undefined || cy === undefined || !hasRate) {
    return null;
  }
  return (
    <path
      className="car-point"
      d={carMarkPath(slot, radius)}
      transform={`translate(${cx},${cy})`}
      fill={carColor(slot)}
      stroke="white"
      strokeWidth={2}
      paintOrder="stroke"
      opacity={opacity}
    />
  );
}
