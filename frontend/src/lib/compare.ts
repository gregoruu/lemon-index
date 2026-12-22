import type {
  AgeBandFailureRate,
  FaultGroup,
  GenerationSummary,
  ModelFailureRates,
  ModelSummary,
} from "@/lib/api/models";
import { formatPercent, roundRate } from "@/lib/format";
import { toHomeSearchModel, type HomeSearchModel } from "@/lib/homeSearch";
import { modelName, type ModelAddress, type ModelNames } from "@/lib/modelSearch";
import { strings } from "@/strings";

export type CompareModel = HomeSearchModel & {
  ageBandNames: string[];
};

type ModelWithGenerations = ModelAddress & {
  generations: GenerationSummary[];
};

export type CarChoice<Model> = {
  model: Model;
  generation?: GenerationSummary;
};

export type CarNames = ModelNames & {
  generationCode?: string;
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

export type Car = CarNames & {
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
  const searchModel = toHomeSearchModel(summary);
  const names = summary.ageBands.map((ageBand) => ageBand.ageBand);
  return { ...searchModel, ageBandNames: names };
}

export function toCar(key: string, failureRates: ModelFailureRates): Car {
  const faultGroups = failureRates.faultGroups ?? [];
  return {
    key,
    make: failureRates.make,
    model: failureRates.model,
    generationCode: failureRates.generation?.code,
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

export function chosenCars<Model extends ModelWithGenerations>(
  cars: string | string[] | undefined,
  models: Model[],
): CarChoice<Model>[] {
  const text = [cars ?? []].flat().join(",");
  const keys = text.split(",").map((key) => key.trim().toLowerCase());
  const uniqueKeys = [...new Set(keys)];
  const chosen: CarChoice<Model>[] = [];
  for (const key of uniqueKeys) {
    const choice = findChoice(key, models);
    if (choice) {
      chosen.push(choice);
    }
  }
  return chosen.slice(0, maxCars);
}

export function findChoice<Model extends ModelWithGenerations>(
  key: string,
  models: Model[],
): CarChoice<Model> | undefined {
  const [makeSlug, modelSlug] = key.split("/");
  const model = models.find(
    (candidate) => candidate.makeSlug === makeSlug && candidate.modelSlug === modelSlug,
  );
  if (!model) {
    return undefined;
  }
  if (key === carKey(model)) {
    return { model };
  }
  const generation = model.generations.find((candidate) => carKey(model, candidate) === key);
  return generation && { model, generation };
}

export function carKey(model: ModelAddress, generation?: { slug: string }): string {
  const modelKey = `${model.makeSlug}/${model.modelSlug}`;
  return generation ? `${modelKey}/${generation.slug}` : modelKey;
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

export function placeCars(
  slots: Slot[],
  previousCars: (Car | undefined)[],
  cars: Car[],
): PlacedCar[] {
  return slots.flatMap((_, slot) => {
    const car = carInSlot(slot, slots, previousCars, cars);
    return car ? [{ slot, car }] : [];
  });
}

export function carInSlot(
  slot: number,
  slots: Slot[],
  previousCars: (Car | undefined)[],
  cars: Car[],
): Car | undefined {
  const key = slots[slot];
  if (key === null) {
    return undefined;
  }
  const chosenCar = cars.find((candidate) => candidate.key === key);
  if (chosenCar) {
    return chosenCar;
  }
  const previousCar = previousCars[slot];
  const shownInAnotherSlot = previousCar !== undefined && slots.includes(previousCar.key);
  return shownInAnotherSlot ? undefined : previousCar;
}

export function carName(car: CarNames): string {
  const name = modelName(car);
  return car.generationCode ? `${name} ${car.generationCode}` : name;
}

export function comparisonName(cars: CarNames[]): string {
  return cars.map(carName).join(", ");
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
  const found = examples.map((keys) => chosenCars(keys, models).map(({ model }) => model));
  return found.filter((example) => example.length === 3);
}
