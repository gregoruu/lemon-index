import type { RegistrationYearFailureRate } from "@/lib/api/models";
import { formatCount, formatPercent } from "@/lib/format";
import { middleYear, type YearSpan } from "@/lib/model/registrationYears";
import { strings } from "@/strings";

export type TooltipTexts = {
  years: string;
  failureRate: string;
  confidenceInterval: string;
  averageCar: string;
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

export type YearWithoutResults = {
  year: number;
  tooltip?: undefined;
};

export type ChartYear = ChartPoint | YearWithoutResults;

export function chartYears(spans: YearSpan[]): ChartYear[] {
  return spans.flatMap((span, index) => {
    const previous = spans[index - 1];
    const gap = previous ? yearsBetween(previous, span) : [];
    return [...gap, pointOfSpan(span)];
  });
}

function yearsBetween(previous: YearSpan, next: YearSpan): YearWithoutResults[] {
  const years: YearWithoutResults[] = [];
  for (let year = previous.to + 1; year < next.from; year++) {
    years.push({ year });
  }
  return years;
}

function pointOfSpan(span: YearSpan): ChartPoint {
  const { rate } = span;
  return {
    year: middleYear(span),
    failureRate: rate.failureRate,
    confidenceInterval: [rate.lower, rate.upper],
    averageFailureRate: rate.averageFailureRate,
    tooltip: tooltipTexts(span),
  };
}

function tooltipTexts(span: YearSpan): TooltipTexts {
  const { label, rate } = span;
  const texts = strings.registrationYears;
  const years = texts.firstRegistered(label);
  const failureRate = formatPercent(rate.failureRate);
  const confidenceInterval = texts.confidenceIntervalRange(intervalText(rate));
  const averageCar = texts.averageCarOf(label);
  const averageFailureRate = formatPercent(rate.averageFailureRate);
  const vehicleCount = formatCount(rate.vehicles);
  const vehicles = texts.inspectionResults(vehicleCount);
  const comparison = strings.comparison[rate.comparison];
  const announcement = texts.announcement(
    years,
    failureRate,
    confidenceInterval,
    averageCar,
    averageFailureRate,
    vehicles,
    comparison,
  );
  return {
    years,
    failureRate,
    confidenceInterval,
    averageCar,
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
