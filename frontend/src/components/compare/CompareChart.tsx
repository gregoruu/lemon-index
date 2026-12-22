"use client";

import { useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Label,
  Line,
  Tooltip,
  YAxis,
} from "recharts";
import { ActiveYearListener } from "@/components/ActiveYearListener";
import {
  CarYearMarks,
  CompareEndLabels,
  LoneAverages,
  LoneIntervals,
} from "@/components/compare/CompareChartLayers";
import { CompareLineTargets } from "@/components/compare/CompareLineTargets";
import { CompareTooltip } from "@/components/compare/CompareTooltip";
import { YearAxis } from "@/components/YearAxis";
import { useNarrowScreen } from "@/hooks/useNarrowScreen";
import { carColor } from "@/lib/carMark";
import { comparisonName, type PlacedCar } from "@/lib/compare";
import { axisEnds, compareAnnouncement, compareRows, compareTicks } from "@/lib/compareChart";
import { formatWholePercent } from "@/lib/format";
import { strings } from "@/strings";

type CompareChartProps = {
  placedCars: PlacedCar[];
  highlightedSlot: number | undefined;
  averageSlot: number | undefined;
  onPickLine: (slot: number) => void;
};

export function CompareChart({
  placedCars,
  highlightedSlot,
  averageSlot,
  onPickLine,
}: CompareChartProps) {
  const narrow = useNarrowScreen();
  const rows = useMemo(() => compareRows(placedCars), [placedCars]);
  const ends = axisEnds(placedCars);
  const ticks = useMemo(() => compareTicks(placedCars), [placedCars]);
  const [activeYear, setActiveYear] = useState<string>();
  const announcement = compareAnnouncement(placedCars, activeYear);
  const highestTick = ticks[ticks.length - 1];
  const averagesShown = placedCars.filter(
    ({ slot }) => averageSlot === undefined || slot === averageSlot,
  );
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
        <YearAxis spans={ends} />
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
            isAnimationActive={false}
          />
        ))}
        {averagesShown.map(({ slot }) => (
          <Line
            key={`average-${slot}`}
            className="average-line"
            dataKey={`cars[${slot}].averageFailureRate`}
            type="monotone"
            stroke="var(--color-chart-average)"
            strokeWidth={1.5}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        ))}
        {highlightedLast.map(({ slot }) => (
          <Line
            key={slot}
            className="car-line"
            dataKey={`cars[${slot}].failureRate`}
            type="monotone"
            stroke={carColor(slot)}
            strokeOpacity={lineOpacity(slot, highlightedSlot)}
            strokeWidth={2.5}
            strokeLinecap="round"
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        ))}
        {highlightedLast.map(({ slot, car }) => (
          <CarYearMarks
            key={slot}
            slot={slot}
            spans={car.spans}
            opacity={lineOpacity(slot, highlightedSlot)}
          />
        ))}
        {placedCars.map(({ slot, car }) => (
          <LoneIntervals key={slot} slot={slot} spans={car.spans} />
        ))}
        {averagesShown.map(({ slot, car }) => (
          <LoneAverages key={slot} spans={car.spans} />
        ))}
        <CompareEndLabels
          placedCars={placedCars}
          highlightedSlot={highlightedSlot}
          averageSlot={averageSlot}
          narrow={narrow}
        />
        {placedCars.length > 1 && (
          <CompareLineTargets rows={rows} placedCars={placedCars} onPick={onPickLine} />
        )}
        <ActiveYearListener onChange={setActiveYear} />
      </ComposedChart>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}

function chartLabel(placedCars: PlacedCar[]): string {
  const names = comparisonName(placedCars.map(({ car }) => car));
  return strings.compare.chart.label(names);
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
