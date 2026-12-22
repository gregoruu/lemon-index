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

export type YearWithoutResults = {
  year: number;
  tooltip?: undefined;
};

export type ChartYear = ChartPoint | YearWithoutResults;

export function chartYears(spans: YearSpan[]): ChartYear[] {
  return spans.flatMap((span, index) => {
    const previous = spans[index - 1];
    const gap = previous ? yearsBetween(previous, span) : [];
    return [...gap, ...pointsOfSpan(span)];
  });
}

function yearsBetween(previous: YearSpan, next: YearSpan): YearWithoutResults[] {
  const years: YearWithoutResults[] = [];
  for (let year = previous.to + 1; year < next.from; year++) {
    years.push({ year });
  }
  return years;
}

function pointsOfSpan(span: YearSpan): ChartPoint[] {
  const { rate } = span;
  const confidenceInterval: [number, number] = [rate.lower, rate.upper];
  const points: ChartPoint[] = [];
  for (let year = span.from; year <= span.to; year++) {
    const tooltip = tooltipTexts(span, year);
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

function tooltipTexts(span: YearSpan, year: number): TooltipTexts {
  const { label, rate } = span;
  const texts = strings.registrationYears;
  const years = texts.firstRegistered(label);
  const failureRate = formatPercent(rate.failureRate);
  const confidenceInterval = texts.confidenceIntervalRange(intervalText(rate));
  const averageFailureRate = formatPercent(rate.averageFailureRate);
  const vehicleCount = formatCount(rate.vehicles);
  const vehicles = texts.inspectionResults(vehicleCount);
  const comparison = strings.comparison[rate.comparison];
  const announcement = texts.announcement(
    announcedYears(span, year),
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

function announcedYears({ from, to, label }: YearSpan, year: number): string {
  const texts = strings.registrationYears;
  if (from === to) {
    return texts.firstRegistered(label);
  }
  return texts.firstRegisteredInGroup(year, label);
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
