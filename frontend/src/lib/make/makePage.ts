import type { MakeModel, MakeModels, OverallComparison } from "@/lib/api/models";
import { formatRatio } from "@/lib/format";
import { strings } from "@/strings";

export type MakeModelRow = {
  model: string;
  href: string;
  inspectionResults: number;
  failureRate: number;
  averageFailureRate: number;
  overall?: OverallComparison;
};

export type RatioScale = {
  end: number;
  ticks: number[];
};

export const averageCarRatio = 1;

export function makeModelRows({ makeSlug, models }: MakeModels): MakeModelRow[] {
  return models.map((model) => makeModelRow(makeSlug, model));
}

function makeModelRow(makeSlug: string, makeModel: MakeModel): MakeModelRow {
  const { model, modelSlug, inspectionResults, overall } = makeModel;
  const failedVehicles = overall?.failedVehicles ?? 0;
  const expectedFailedVehicles = overall?.expectedFailedVehicles ?? 0;
  return {
    model,
    href: `/models/${makeSlug}/${modelSlug}`,
    inspectionResults,
    failureRate: failedVehicles / inspectionResults,
    averageFailureRate: expectedFailedVehicles / inspectionResults,
    overall,
  };
}

export function makeInspectionResults(models: MakeModel[]): number {
  let results = 0;
  for (const model of models) {
    results += model.inspectionResults;
  }
  return results;
}

export function ratioScale(models: MakeModel[]): RatioScale {
  const end = scaleEnd(models);
  const step = end > 2.5 ? 1 : 0.5;
  const ticks: number[] = [];
  for (let tick = 0; tick <= end; tick += step) {
    ticks.push(tick);
  }
  return { end, ticks };
}

function scaleEnd(models: MakeModel[]): number {
  const smallestEnd = 1.5;
  const room = 0.1;
  const ratios = models.map((model) => model.overall?.ratio ?? 0);
  const highestRatio = Math.max(...ratios);
  const nextHalf = Math.ceil((highestRatio + room) * 2) / 2;
  return Math.max(smallestEnd, nextHalf);
}

export function ratioPosition(ratio: number, scale: RatioScale): string {
  const fraction = Math.min(ratio / scale.end, 1);
  return `${fraction * 100}%`;
}

export function intervalWidth(overall: OverallComparison, scale: RatioScale): string {
  const shownUpper = Math.min(overall.upper, scale.end);
  const shownInterval = shownUpper - overall.lower;
  return ratioPosition(shownInterval, scale);
}

export function ratioDescription(overall: OverallComparison): string {
  const ratio = formatRatio(overall.ratio);
  const lower = formatRatio(overall.lower);
  const upper = formatRatio(overall.upper);
  return strings.makePage.ratio(ratio, lower, upper);
}
