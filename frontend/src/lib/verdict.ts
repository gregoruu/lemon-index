import type { OverallComparison } from "@/lib/api/models";
import { formatWholePercent } from "@/lib/format";
import { strings } from "@/strings";

export function overallDifference(overall: OverallComparison): string {
  const texts = strings.verdict;
  const difference = differenceFromAverage(overall.ratio);
  if (overall.comparison === "BETTER") {
    return texts.lessOften(difference);
  }
  if (overall.comparison === "WORSE") {
    return texts.moreOften(difference);
  }
  return texts.aboutAsOften;
}

export function overallInterval(overall: OverallComparison): string {
  const texts = strings.verdict;
  const lower = differenceFromAverage(overall.lower);
  const upper = differenceFromAverage(overall.upper);
  if (overall.comparison === "BETTER") {
    return texts.intervalLess(upper, lower);
  }
  if (overall.comparison === "WORSE") {
    return texts.intervalMore(lower, upper);
  }
  return texts.intervalAroundAverage(lower, upper);
}

function differenceFromAverage(ratio: number): string {
  const difference = Math.abs(1 - ratio);
  return formatWholePercent(difference);
}
