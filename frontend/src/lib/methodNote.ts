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
  const resultCount = inspectionResultCount(ageBands);
  const results = formatCount(resultCount);
  const yearsText = yearRange(years);
  const basedOn = texts.basedOn(results, yearsText);
  const difference = overallDifference(overall);
  const interval = overallInterval(overall);
  const overallResult = texts.overall(difference, interval);
  const sentences = [basedOn, texts.failed, texts.comparedWith, texts.band, overallResult];
  return sentences.join(" ");
}

function inspectionResultCount(ageBands: AgeBandFailureRate[]): number {
  let results = 0;
  for (const ageBand of ageBands) {
    results += ageBand.vehicles;
  }
  return results;
}

function yearRange(years: number[]): string {
  const firstYear = years[0];
  const lastYear = years[years.length - 1];
  if (firstYear === lastYear) {
    return `${firstYear}`;
  }
  return `${firstYear}–${lastYear}`;
}
