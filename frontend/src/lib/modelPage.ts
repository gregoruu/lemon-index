import type { AgeBandFailureRate, Generation, ModelFailureRates } from "@/lib/api/models";
import { strings } from "@/strings";

export function pageName(failureRates: ModelFailureRates): string {
  const modelName = `${failureRates.make} ${failureRates.model}`;
  if (!failureRates.generation) {
    return modelName;
  }
  return `${modelName} ${failureRates.generation.code}`;
}

export function inspectionResults(ageBands: AgeBandFailureRate[]): number {
  let results = 0;
  for (const ageBand of ageBands) {
    results += ageBand.vehicles;
  }
  return results;
}

export function inspectionYears(years: number[]): string {
  const firstYear = years[0];
  const lastYear = years[years.length - 1];
  if (firstYear === lastYear) {
    return `${firstYear}`;
  }
  return strings.modelPage.yearRange(firstYear, lastYear);
}

export function firstRegistered(generation: Generation | undefined): string {
  const texts = strings.modelPage;
  if (!generation) {
    return texts.allYears;
  }
  if (generation.toYear === undefined) {
    return texts.fromYear(generation.fromYear);
  }
  return texts.yearRange(generation.fromYear, generation.toYear);
}

export function generationYears(generation: Generation): string {
  const texts = strings.modelPage;
  if (generation.toYear === undefined) {
    return texts.openYearRange(generation.fromYear);
  }
  return texts.yearRange(generation.fromYear, generation.toYear);
}

export function modelPath(makeSlug: string, modelSlug: string): string {
  return `/models/${makeSlug}/${modelSlug}`;
}

export function generationPath(makeSlug: string, modelSlug: string, generationSlug: string): string {
  return `/models/${makeSlug}/${modelSlug}/${generationSlug}`;
}
