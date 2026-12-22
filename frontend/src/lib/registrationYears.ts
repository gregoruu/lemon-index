import type { Generation, RegistrationYearFailureRate } from "@/lib/api/models";
import { strings } from "@/strings";

export type YearSpan = {
  from: number;
  to: number;
  label: string;
  rate: RegistrationYearFailureRate;
};

export function yearSpans(registrationYears: RegistrationYearFailureRate[]): YearSpan[] {
  return registrationYears.map((rate, index) => yearSpan(rate, index === 0));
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

export function spansOfGeneration(spans: YearSpan[], generation: Generation | undefined): YearSpan[] {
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

export function yearTicks(spans: YearSpan[], mostTicks: number): number[] {
  const oldest = spans[0];
  const last = spans[spans.length - 1].to;
  const yearCount = last - oldest.from + 1;
  const step = tickStep(yearCount, mostTicks);
  const openEnded = isOpenEnded(oldest);
  const spaceForLabel = (yearCount * 1.5) / mostTicks;
  const firstYear = openEnded ? oldest.to + spaceForLabel : oldest.from;
  const ticks = openEnded ? [oldest.from + 1] : [];
  const firstTick = Math.ceil(firstYear / step) * step;
  for (let year = firstTick; year <= last; year += step) {
    ticks.push(year);
  }
  return ticks;
}

function tickStep(yearCount: number, mostTicks: number): number {
  const steps = [1, 2, 5, 10, 20];
  return steps.find((step) => yearCount / step <= mostTicks) ?? 20;
}
