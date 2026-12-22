import type { ModelSummary } from "@/lib/api/models";
import { roundRate } from "@/lib/format";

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

const aliases: Record<string, string> = {
  vw: "volkswagen",
  merc: "mercedes",
  mb: "mercedes",
  chevy: "chevrolet",
};

export function toSearchModels(summaries: ModelSummary[]): SearchModel[] {
  return summaries.map(toSearchModel);
}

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
  const queryWords = wordsOf(query).map(withoutAlias);
  if (queryWords.length === 0) {
    return [];
  }
  const matches = models.filter((model) => matchesAll(model, queryWords));
  const firstWord = queryWords[0];
  const modelNameMatches = matches.filter((model) => modelNameStartsWith(model, firstWord));
  const makeOnlyMatches = matches.filter((model) => !modelNameStartsWith(model, firstWord));
  const byName = [...modelNameMatches, ...makeOnlyMatches];
  const wholeWordMatches = byName.filter((model) => hasEveryWord(model, queryWords));
  const partialMatches = byName.filter((model) => !hasEveryWord(model, queryWords));
  const ranked = [...wholeWordMatches, ...partialMatches];
  return ranked.slice(0, limit);
}

function hasEveryWord(model: SearchModel, queryWords: string[]): boolean {
  const nameWords = wordsOf(modelName(model));
  return queryWords.every((queryWord) => nameWords.includes(queryWord));
}

function matchesAll(model: SearchModel, queryWords: string[]): boolean {
  const nameWords = wordsOf(modelName(model));
  const joinedName = nameWords.join("");
  return queryWords.every((queryWord) => matchesWord(queryWord, nameWords, joinedName));
}

function matchesWord(queryWord: string, nameWords: string[], joinedName: string): boolean {
  const startsAWord = nameWords.some((nameWord) => nameWord.startsWith(queryWord));
  if (startsAWord) {
    return true;
  }
  const longEnough = queryWord.length >= 3;
  return longEnough && joinedName.includes(queryWord);
}

function modelNameStartsWith(model: SearchModel, queryWord: string): boolean {
  const modelWords = wordsOf(model.model);
  return modelWords.some((modelWord) => modelWord.startsWith(queryWord));
}

function withoutAlias(word: string): string {
  return aliases[word] ?? word;
}

function wordsOf(text: string): string[] {
  const withoutAccents = text.normalize("NFD").replace(/\p{M}/gu, "");
  const lowercase = withoutAccents.toLowerCase();
  const spaced = lowercase.replace(/[-/]/g, " ");
  return spaced.split(/\s+/).filter((word) => word.length > 0);
}
