import type { AgeBandFailureRate, FaultGroup, ModelFailureRates, ModelSummary } from "@/lib/api/models";
import { formatPercent, roundRate } from "@/lib/format";
import {
  modelName,
  toSearchModel,
  type ModelAddress,
  type ModelNames,
  type SearchModel,
} from "@/lib/modelSearch";
import { strings } from "@/strings";

export type CompareModel = SearchModel & {
  ageBandNames: string[];
};

export type CarAgeBand = {
  ageBand: string;
  vehicles: number;
  failureRate: number;
  lower: number;
  upper: number;
  averageFailureRate: number;
};

export type CarFaultGroup = {
  code: string;
  share: number;
  averageShare: number;
};

export type Car = ModelNames & {
  key: string;
  ageBands: CarAgeBand[];
  faultGroups: CarFaultGroup[];
};

export type Slot = string | null;

export type PlacedCar = {
  slot: number;
  car: Car;
};

export const maxCars = 5;

export const ageBandNames = ["4-5", "6-7", "8-9", "10-11", "12-13", "14-15", "16+"];

export function toCompareModel(summary: ModelSummary): CompareModel {
  const searchModel = toSearchModel(summary);
  const names = summary.ageBands.map((ageBand) => ageBand.ageBand);
  return { ...searchModel, ageBandNames: names };
}

export function toCar(key: string, failureRates: ModelFailureRates): Car {
  const faultGroups = failureRates.faultGroups ?? [];
  return {
    key,
    make: failureRates.make,
    model: failureRates.model,
    ageBands: failureRates.ageBands.map(toCarAgeBand),
    faultGroups: faultGroups.map(toCarFaultGroup),
  };
}

function toCarAgeBand(ageBand: AgeBandFailureRate): CarAgeBand {
  return {
    ageBand: ageBand.ageBand,
    vehicles: ageBand.vehicles,
    failureRate: roundRate(ageBand.failureRate),
    lower: roundRate(ageBand.lower),
    upper: roundRate(ageBand.upper),
    averageFailureRate: roundRate(ageBand.averageFailureRate),
  };
}

function toCarFaultGroup(faultGroup: FaultGroup): CarFaultGroup {
  return {
    code: faultGroup.code,
    share: roundRate(faultGroup.share),
    averageShare: roundRate(faultGroup.averageShare),
  };
}

export function chosenModels<Model extends ModelAddress>(
  cars: string | string[] | undefined,
  models: Model[],
): Model[] {
  const text = [cars ?? []].flat().join(",");
  const keys = text.split(",").map((key) => key.trim().toLowerCase());
  const uniqueKeys = [...new Set(keys)];
  const chosen: Model[] = [];
  for (const key of uniqueKeys) {
    const model = models.find((candidate) => carKey(candidate) === key);
    if (model) {
      chosen.push(model);
    }
  }
  return chosen.slice(0, maxCars);
}

export function carKey(model: ModelAddress): string {
  return `${model.makeSlug}/${model.modelSlug}`;
}

export function chosenKeys(slots: Slot[]): string[] {
  return slots.filter((slot) => slot !== null);
}

export function compareHref(keys: string[]): string {
  if (keys.length === 0) {
    return "/compare";
  }
  return `/compare?cars=${keys.join(",")}`;
}

export function slotsOf(keys: string[]): Slot[] {
  return Array.from({ length: maxCars }, (_, slot) => keys[slot] ?? null);
}

export function placeCars(slots: Slot[], cars: Car[]): PlacedCar[] {
  const placedCars: PlacedCar[] = [];
  slots.forEach((key, slot) => {
    const car = cars.find((candidate) => candidate.key === key);
    if (car) {
      placedCars.push({ slot, car });
    }
  });
  return placedCars;
}

export function comparisonName(models: ModelNames[]): string {
  return models.map(modelName).join(", ");
}

export function shortName(car: ModelNames): string {
  const clearWithoutMake = car.model.length > 3;
  return clearWithoutMake ? car.model : modelName(car);
}

export function ageBandOf(car: Car, name: string): CarAgeBand | undefined {
  return car.ageBands.find((ageBand) => ageBand.ageBand === name);
}

export function intervalText(ageBand: CarAgeBand): string {
  const lower = (ageBand.lower * 100).toFixed(1);
  const upper = formatPercent(ageBand.upper);
  return strings.compare.interval(lower, upper);
}

export function examplesAmong(models: CompareModel[]): CompareModel[][] {
  const examples = [
    ["bmw/3-series", "audi/a4", "mercedes-benz/c-class"],
    ["volkswagen/passat", "skoda/superb", "toyota/avensis"],
    ["volkswagen/golf", "ford/focus", "toyota/corolla"],
  ];
  const found = examples.map((keys) => chosenModels(keys, models));
  return found.filter((example) => example.length === 3);
}
