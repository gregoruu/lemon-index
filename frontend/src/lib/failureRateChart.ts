import type { RegistrationYearFailureRate } from "@/lib/api/models";
import { formatCount, formatPercent } from "@/lib/format";
import type { YearSpan } from "@/lib/registrationYears";
import { strings } from "@/strings";

export type TooltipTexts = {
  years: string;
  failureRate: string;
  confidenceInterval: string;
  averageFailureRate: string;
  vehicles: string;
  comparison: string;
  announcement: string;
};

export type ChartPoint = {
  year: number;
  failureRate: number;
  confidenceInterval: [number, number];
  averageFailureRate: number;
  tooltip: TooltipTexts;
};

export function chartPoints(spans: YearSpan[]): ChartPoint[] {
  return spans.flatMap(pointsOfSpan);
}

function pointsOfSpan(span: YearSpan): ChartPoint[] {
  const { rate } = span;
  const confidenceInterval: [number, number] = [rate.lower, rate.upper];
  const tooltip = tooltipTexts(span);
  const points: ChartPoint[] = [];
  for (let year = span.from; year <= span.to; year++) {
    points.push({
      year,
      failureRate: rate.failureRate,
      confidenceInterval,
      averageFailureRate: rate.averageFailureRate,
      tooltip,
    });
  }
  return points;
}

function tooltipTexts({ label, rate }: YearSpan): TooltipTexts {
  const texts = strings.registrationYears;
  const years = texts.firstRegistered(label);
  const failureRate = formatPercent(rate.failureRate);
  const confidenceInterval = texts.confidenceIntervalRange(intervalText(rate));
  const averageFailureRate = formatPercent(rate.averageFailureRate);
  const vehicleCount = formatCount(rate.vehicles);
  const vehicles = texts.inspectionResults(vehicleCount);
  const comparison = strings.comparison[rate.comparison];
  const announcement = texts.announcement(
    years,
    failureRate,
    confidenceInterval,
    averageFailureRate,
    vehicles,
    comparison,
  );
  return {
    years,
    failureRate,
    confidenceInterval,
    averageFailureRate,
    vehicles,
    comparison,
    announcement,
  };
}

export function intervalText(rate: RegistrationYearFailureRate): string {
  const lower = formatPercent(rate.lower);
  const upper = formatPercent(rate.upper);
  return `${lower}–${upper}`;
}

export function percentTicks(registrationYears: RegistrationYearFailureRate[]): number[] {
  const rates = registrationYears.flatMap((rate) => [rate.upper, rate.averageFailureRate]);
  const highest = Math.max(...rates);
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

function tickStep(highestPercent: number): number {
  if (highestPercent > 20) {
    return 10;
  }
  return 5;
}
