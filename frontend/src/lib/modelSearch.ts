import type { ModelSummary } from "@/lib/api/models";
import { roundRate } from "@/lib/format";
import { hasEveryWord, hasWordStartingWith, matchesEveryWord, queryWordsOf } from "@/lib/searchWords";

export type SparklinePoint = {
  failureRate: number;
  averageFailureRate: number;
};

export type ModelNames = {
  make: string;
  model: string;
};

export type ModelAddress = {
  makeSlug: string;
  modelSlug: string;
};

export type SearchModel = ModelNames & ModelAddress & {
  inspectionResults: number;
  ageBands: SparklinePoint[];
};

export type ModelMatches<Model> = {
  wholeWordMatches: Model[];
  partialMatches: Model[];
};

export function toSearchModel(summary: ModelSummary): SearchModel {
  const ageBands = summary.ageBands.map((ageBand) => ({
    failureRate: roundRate(ageBand.failureRate),
    averageFailureRate: roundRate(ageBand.averageFailureRate),
  }));
  return {
    make: summary.make,
    model: summary.model,
    makeSlug: summary.makeSlug,
    modelSlug: summary.modelSlug,
    inspectionResults: summary.inspectionResults,
    ageBands,
  };
}

export function modelHref(model: ModelAddress): string {
  return `/models/${model.makeSlug}/${model.modelSlug}`;
}

export function modelName(model: ModelNames): string {
  return `${model.make} ${model.model}`;
}

export function searchModels(models: SearchModel[], query: string, limit: number): SearchModel[] {
  const queryWords = queryWordsOf(query);
  const { wholeWordMatches, partialMatches } = matchModels(models, queryWords);
  const ranked = [...wholeWordMatches, ...partialMatches];
  return ranked.slice(0, limit);
}

export function matchModels<Model extends ModelNames>(
  models: Model[],
  queryWords: string[],
): ModelMatches<Model> {
  if (queryWords.length === 0) {
    return { wholeWordMatches: [], partialMatches: [] };
  }
  const matches = models.filter((model) => matchesEveryWord(modelName(model), queryWords));
  const firstWord = queryWords[0];
  const modelNameMatches = matches.filter((model) => hasWordStartingWith(model.model, firstWord));
  const makeOnlyMatches = matches.filter((model) => !hasWordStartingWith(model.model, firstWord));
  const byName = [...modelNameMatches, ...makeOnlyMatches];
  const wholeWordMatches = byName.filter((model) => hasEveryWord(modelName(model), queryWords));
  const partialMatches = byName.filter((model) => !hasEveryWord(modelName(model), queryWords));
  return { wholeWordMatches, partialMatches };
}

export function highestRate(models: SearchModel[]): number {
  let highest = 0.05;
  for (const model of models) {
    for (const ageBand of model.ageBands) {
      highest = Math.max(highest, ageBand.failureRate, ageBand.averageFailureRate);
    }
  }
  return highest;
}
