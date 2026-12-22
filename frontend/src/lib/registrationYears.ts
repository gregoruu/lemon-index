import type { Generation, RegistrationYearFailureRate } from "@/lib/api/models";
import { strings } from "@/strings";

export type YearSpan = {
  from: number;
  to: number;
  label: string;
  rate: RegistrationYearFailureRate;
};

export function yearSpans(
  registrationYears: RegistrationYearFailureRate[],
  generations: Generation[],
): YearSpan[] {
  return registrationYears.map((rate, index) => {
    const oldest = index === 0 && isOutsideGenerations(rate, generations);
    return yearSpan(rate, oldest);
  });
}

function isOutsideGenerations(
  rate: RegistrationYearFailureRate,
  generations: Generation[],
): boolean {
  const [firstGeneration] = generations;
  return !firstGeneration || rate.toYear < firstGeneration.fromYear;
}

function yearSpan(rate: RegistrationYearFailureRate, oldest: boolean): YearSpan {
  const { fromYear, toYear } = rate;
  const longTail = oldest && toYear - fromYear >= 10;
  if (longTail) {
    const label = strings.registrationYears.andOlder(toYear);
    return { from: toYear - 2, to: toYear, label, rate };
  }
  const label = yearsLabel(fromYear, toYear);
  return { from: fromYear, to: toYear, label, rate };
}

function yearsLabel(fromYear: number, toYear: number): string {
  if (fromYear === toYear) {
    return `${fromYear}`;
  }
  return strings.modelPage.yearRange(fromYear, toYear);
}

export function isOpenEnded(span: YearSpan): boolean {
  return span.from > span.rate.fromYear;
}

export function spansOfGeneration(
  spans: YearSpan[],
  generation: Generation | undefined,
): YearSpan[] {
  if (!generation) {
    return spans;
  }
  const { fromYear, toYear = Infinity } = generation;
  return spans.filter((span) => span.to >= fromYear && span.to <= toYear);
}

export function yearDomain(spans: YearSpan[]): [number, number] {
  const first = spans[0].from;
  const last = spans[spans.length - 1].to;
  const fewestYears = 6;
  const missingYears = Math.max(0, fewestYears - (last - first + 1));
  const margin = 0.5 + missingYears / 2;
  return [first - margin, last + margin];
}

export function loneYears(spans: YearSpan[]): YearSpan[] {
  return spans.filter((span, index) => {
    const singleYear = span.from === span.to;
    const follows = spans[index - 1]?.to === span.from - 1;
    const isFollowed = spans[index + 1]?.from === span.to + 1;
    return singleYear && !follows && !isFollowed;
  });
}

export function yearTicks(spans: YearSpan[], plotWidth: number): number[] {
  const [domainStart, domainEnd] = yearDomain(spans);
  const yearWidth = plotWidth / (domainEnd - domainStart);
  const oldest = spans[0];
  const newest = spans[spans.length - 1];
  const step = tickStep(yearWidth);
  const oldestText = oldestTickText(oldest, plotWidth);
  const ticks = oldestText ? [middleYear(oldest)] : [];
  const firstYear = oldestText ? yearAfterText(oldest, oldestText, yearWidth) : oldest.from;
  const spaceAtTheEnd = 8;
  const lastYear = newest.to + 0.5 - spaceAtTheEnd / yearWidth;
  const firstTick = Math.ceil(firstYear / step) * step;
  for (let year = firstTick; year <= lastYear; year += step) {
    ticks.push(year);
  }
  if (ticks.length === 0) {
    return [oldest.from];
  }
  return ticks;
}

export function oldestTickText(oldest: YearSpan, plotWidth: number): string | undefined {
  if (!isOpenEnded(oldest)) {
    return undefined;
  }
  const spaceIsTight = plotWidth < 600;
  return spaceIsTight ? strings.registrationYears.upTo(oldest.to) : oldest.label;
}

function middleYear(span: YearSpan): number {
  return (span.from + span.to) / 2;
}

function yearAfterText(oldest: YearSpan, oldestText: string, yearWidth: number): number {
  const characterWidth = 7;
  const halfText = (oldestText.length * characterWidth) / 2;
  const halfYearAndGap = 24;
  const textEnd = middleYear(oldest) + (halfText + halfYearAndGap) / yearWidth;
  return Math.max(textEnd, oldest.to + 1);
}

function tickStep(yearWidth: number): number {
  const spacePerTick = 40;
  const steps = [1, 2, 5, 10, 20];
  return steps.find((step) => step * yearWidth >= spacePerTick) ?? 50;
}
