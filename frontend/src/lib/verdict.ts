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
  if (overall.comparison === "BETTER") {
    const smaller = differenceFromAverage(overall.upper);
    const larger = differenceFromAverage(overall.lower);
    return texts.intervalLess(smaller, larger);
  }
  if (overall.comparison === "WORSE") {
    const smaller = differenceFromAverage(overall.lower);
    const larger = differenceFromAverage(overall.upper);
    return texts.intervalMore(smaller, larger);
  }
  const lower = boundText(overall.lower);
  const upper = boundText(overall.upper);
  return texts.intervalAroundAverage(lower, upper);
}

function boundText(bound: number): string {
  const texts = strings.verdict;
  if (bound === 1) {
    return texts.sameRate;
  }
  const difference = differenceFromAverage(bound);
  if (bound < 1) {
    return texts.less(difference);
  }
  return texts.more(difference);
}

function differenceFromAverage(ratio: number): string {
  const percent = Math.round(Math.abs(1 - ratio) * 100);
  if (percent === 0) {
    return strings.verdict.lessThanOnePercent;
  }
  const difference = percent / 100;
  return formatWholePercent(difference);
}
