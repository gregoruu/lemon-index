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

function differenceFromAverage(ratio: number): string {
  const percent = Math.round(Math.abs(1 - ratio) * 100);
  if (percent === 0) {
    return strings.verdict.lessThanOnePercent;
  }
  const difference = percent / 100;
  return formatWholePercent(difference);
}
