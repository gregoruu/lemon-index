import type { GenerationSummary, ModelSummary } from "@/lib/api/models";
import { generationPath, makePath } from "@/lib/model/modelPage";
import {
  matchModels,
  modelHref,
  modelName,
  toSearchModel,
  type ModelAddress,
  type ModelNames,
  type SearchModel,
} from "@/lib/search/modelSearch";
import { hasWordStartingWith, matchesEveryWord, queryWordsOf, wordsOf } from "@/lib/search/searchWords";

export type SearchableModel = ModelNames & ModelAddress & {
  generations: GenerationSummary[];
};

export type HomeSearchModel = SearchModel & SearchableModel;

export type MakeResult = {
  kind: "make";
  make: string;
  makeSlug: string;
  modelCount: number;
};

export type ModelResult<Model extends SearchableModel = HomeSearchModel> = {
  kind: "model";
  model: Model;
};

export type GenerationResult<Model extends SearchableModel = HomeSearchModel> = {
  kind: "generation";
  model: Model;
  generation: GenerationSummary;
};

export type CarResult<Model extends SearchableModel = HomeSearchModel> =
  | ModelResult<Model>
  | GenerationResult<Model>;

export type HomeSearchResult<Model extends SearchableModel = HomeSearchModel> =
  | MakeResult
  | CarResult<Model>;

type GenerationMatches<Model extends SearchableModel> = {
  fullCodeMatches: GenerationResult<Model>[];
  partialCodeMatches: GenerationResult<Model>[];
};

type QuerySplit = {
  typedCode: string;
  otherWords: string[];
  codeIsLast: boolean;
};

export function toHomeSearchModel(summary: ModelSummary): HomeSearchModel {
  const searchModel = toSearchModel(summary);
  return { ...searchModel, generations: summary.generations };
}

export function toSearchableModel(summary: ModelSummary): SearchableModel {
  const { make, model, makeSlug, modelSlug, generations } = summary;
  return { make, model, makeSlug, modelSlug, generations };
}

export function searchHome<Model extends SearchableModel>(
  models: Model[],
  query: string,
  limit: number,
): HomeSearchResult<Model>[] {
  const queryWords = queryWordsOf(query);
  if (queryWords.length === 0) {
    return [];
  }
  const makes = matchMakes(models, queryWords);
  const cars = searchCars(models, query);
  return [...makes, ...cars].slice(0, limit);
}

export function searchCars<Model extends SearchableModel>(
  models: Model[],
  query: string,
): CarResult<Model>[] {
  const queryWords = queryWordsOf(query);
  if (queryWords.length === 0) {
    return [];
  }
  const { wholeWordMatches, partialMatches } = matchModels(models, queryWords);
  const { fullCodeMatches, partialCodeMatches } = matchGenerations(models, queryWords);
  const namesAModel = wholeWordMatches.length > 0;
  const shownPartialCodeMatches = namesAModel ? [] : partialCodeMatches;
  return [
    ...wholeWordMatches.map(modelResult),
    ...fullCodeMatches,
    ...partialMatches.map(modelResult),
    ...shownPartialCodeMatches,
  ];
}

export function resultHref(result: HomeSearchResult<SearchableModel>): string {
  switch (result.kind) {
    case "make":
      return makePath(result.makeSlug);
    case "model":
      return modelHref(result.model);
    case "generation":
      return generationPath(result.model.makeSlug, result.model.modelSlug, result.generation.slug);
  }
}

function modelResult<Model extends SearchableModel>(model: Model): ModelResult<Model> {
  return { kind: "model", model };
}

function matchMakes(models: SearchableModel[], queryWords: string[]): MakeResult[] {
  const mostMakesShown = 3;
  const makes = new Map<string, MakeResult>();
  for (const { make, makeSlug } of models) {
    if (startsMakeName(make, queryWords)) {
      const modelCount = (makes.get(makeSlug)?.modelCount ?? 0) + 1;
      makes.set(makeSlug, { kind: "make", make, makeSlug, modelCount });
    }
  }
  return [...makes.values()].slice(0, mostMakesShown);
}

function startsMakeName(make: string, queryWords: string[]): boolean {
  const makeWords = wordsOf(make);
  if (queryWords.length === 1) {
    return makeWords.join("").startsWith(queryWords[0]);
  }
  return queryWords.every((queryWord, index) => makeWords[index]?.startsWith(queryWord));
}

function matchGenerations<Model extends SearchableModel>(
  models: Model[],
  queryWords: string[],
): GenerationMatches<Model> {
  const splits = splitsOf(queryWords);
  const fullCodeMatches: GenerationResult<Model>[] = [];
  const partialCodeMatches: GenerationResult<Model>[] = [];
  for (const model of models) {
    const modelSplits = splits.filter((split) => canNameAGenerationOf(model, split));
    for (const generation of model.generations) {
      const code = wordsOf(generation.code).join("");
      const result: GenerationResult<Model> = { kind: "generation", model, generation };
      if (modelSplits.some((split) => isFullCode(model, split, code))) {
        fullCodeMatches.push(result);
      } else if (modelSplits.some((split) => isPartialCode(split, code))) {
        partialCodeMatches.push(result);
      }
    }
  }
  return { fullCodeMatches, partialCodeMatches };
}

function splitsOf(queryWords: string[]): QuerySplit[] {
  const mostCodeWords = 3;
  const splits: QuerySplit[] = [];
  for (let start = 0; start < queryWords.length; start++) {
    const lastEnd = Math.min(start + mostCodeWords, queryWords.length);
    for (let end = start + 1; end <= lastEnd; end++) {
      const typedCode = queryWords.slice(start, end).join("");
      const otherWords = [...queryWords.slice(0, start), ...queryWords.slice(end)];
      const codeIsLast = end === queryWords.length;
      splits.push({ typedCode, otherWords, codeIsLast });
    }
  }
  return splits;
}

function canNameAGenerationOf(model: SearchableModel, split: QuerySplit): boolean {
  const longEnoughAlone = split.typedCode.length >= 2;
  const clearEnough = longEnoughAlone || namesTheModel(model, split);
  return clearEnough && matchesEveryWord(modelName(model), split.otherWords);
}

function isFullCode(model: SearchableModel, split: QuerySplit, code: string): boolean {
  const number = generationNumber(code);
  if (number !== undefined && generationNumber(split.typedCode) === number) {
    return namesTheModel(model, split);
  }
  const hasDigit = /\d/.test(code);
  return split.typedCode === code && (hasDigit || namesTheModel(model, split));
}

function generationNumber(code: string): number | undefined {
  const romanNumbers = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"];
  const numberedCode = /^(?:mk|mark|series|gen)?(\d+|[iv]+)(?:st|nd|rd|th)?(?:gen)?$/;
  const written = numberedCode.exec(code)?.[1];
  if (written === undefined) {
    return undefined;
  }
  const romanIndex = romanNumbers.indexOf(written);
  return romanIndex === -1 ? Number(written) : romanIndex + 1;
}

function isPartialCode(split: QuerySplit, code: string): boolean {
  return split.codeIsLast && code.startsWith(split.typedCode);
}

function namesTheModel(model: SearchableModel, split: QuerySplit): boolean {
  return split.otherWords.some((word) => hasWordStartingWith(model.model, word));
}
