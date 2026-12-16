import type { AgeBandFailureRate, OverallComparison } from "@/lib/api/models";
import { formatCount } from "@/lib/format";
import { overallDifference, overallInterval } from "@/lib/verdict";
import { strings } from "@/strings";

export function methodNote(
  ageBands: AgeBandFailureRate[],
  years: number[],
  overall: OverallComparison,
): string {
  const texts = strings.methodNote;
  const carTotal = carCount(ageBands);
  const cars = formatCount(carTotal);
  const yearsText = yearRange(years);
  const basedOn = texts.basedOn(cars, yearsText);
  const difference = overallDifference(overall);
  const interval = overallInterval(overall);
  const overallResult = texts.overall(difference, interval);
  const sentences = [basedOn, texts.failed, texts.comparedWith, texts.band, overallResult];
  return sentences.join(" ");
}

function carCount(ageBands: AgeBandFailureRate[]): number {
  let cars = 0;
  for (const ageBand of ageBands) {
    cars += ageBand.vehicles;
  }
  return cars;
}

function yearRange(years: number[]): string {
  const firstYear = years[0];
  const lastYear = years[years.length - 1];
  if (firstYear === lastYear) {
    return `${firstYear}`;
  }
  return `${firstYear}–${lastYear}`;
}
