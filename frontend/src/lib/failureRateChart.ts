import type { AgeBandFailureRate } from "@/lib/api/models";
import { formatCount, formatPercent } from "@/lib/format";
import { strings } from "@/strings";

export type TooltipTexts = {
  age: string;
  failureRate: string;
  confidenceInterval: string;
  averageFailureRate: string;
  vehicles: string;
  comparison: string;
  announcement: string;
};

export type ChartPoint = {
  ageBand: string;
  failureRate: number;
  confidenceInterval: [number, number];
  averageFailureRate: number;
  tooltip: TooltipTexts;
};

export function chartPoints(ageBands: AgeBandFailureRate[]): ChartPoint[] {
  return ageBands.map(chartPoint);
}

function chartPoint(ageBand: AgeBandFailureRate): ChartPoint {
  const confidenceInterval: [number, number] = [ageBand.lower, ageBand.upper];
  const tooltip = tooltipTexts(ageBand);
  return {
    ageBand: ageBand.ageBand,
    failureRate: ageBand.failureRate,
    confidenceInterval,
    averageFailureRate: ageBand.averageFailureRate,
    tooltip,
  };
}

function tooltipTexts(ageBand: AgeBandFailureRate): TooltipTexts {
  const texts = strings.failureRateChart;
  const age = texts.ageBand(ageBand.ageBand);
  const failureRate = formatPercent(ageBand.failureRate);
  const lower = formatPercent(ageBand.lower);
  const upper = formatPercent(ageBand.upper);
  const confidenceInterval = texts.confidenceIntervalRange(lower, upper);
  const averageFailureRate = formatPercent(ageBand.averageFailureRate);
  const vehicleCount = formatCount(ageBand.vehicles);
  const vehicles = texts.inspectionResults(vehicleCount);
  const comparison = strings.comparison[ageBand.comparison];
  const announcement = texts.announcement(
    age,
    failureRate,
    confidenceInterval,
    averageFailureRate,
    vehicles,
    comparison,
  );
  return {
    age,
    failureRate,
    confidenceInterval,
    averageFailureRate,
    vehicles,
    comparison,
    announcement,
  };
}

export function percentTicks(ageBands: AgeBandFailureRate[]): number[] {
  const highest = highestRate(ageBands);
  return ticksUpTo(highest);
}

export function ticksUpTo(highest: number): number[] {
  const highestPercent = highest * 100;
  const step = tickStep(highestPercent);
  const stepCount = Math.ceil(highestPercent / step);
  const ticks: number[] = [];
  for (let index = 0; index <= stepCount; index++) {
    const percent = index * step;
    ticks.push(percent / 100);
  }
  return ticks;
}

function highestRate(ageBands: AgeBandFailureRate[]): number {
  const rates = ageBands.flatMap((ageBand) => [ageBand.upper, ageBand.averageFailureRate]);
  return Math.max(...rates);
}

function tickStep(highestPercent: number): number {
  if (highestPercent > 20) {
    return 10;
  }
  return 5;
}

export function endLabelsFit(modelY: number, averageY: number): boolean {
  const distance = Math.abs(modelY - averageY);
  return distance >= 16;
}

export function nameFitsEndLabel(name: string): boolean {
  const labelSpace = 108;
  const characterWidth = 7;
  const nameWidth = name.length * characterWidth;
  return nameWidth <= labelSpace;
}
