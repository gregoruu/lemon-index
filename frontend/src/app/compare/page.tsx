import type { Metadata } from "next";
import { connection } from "next/server";
import { cache } from "react";
import { ComparePage } from "@/components/compare/ComparePage";
import {
  getGenerationFailureRates,
  getModelFailureRates,
  getModelList,
  type ModelSummary,
} from "@/lib/api/models";
import {
  carKey,
  chosenCars,
  comparisonName,
  toCar,
  type Car,
  type CarChoice,
} from "@/lib/compare/compare";
import { toHomeSearchModel } from "@/lib/search/homeSearch";
import { strings } from "@/strings";

type CompareRouteProps = PageProps<"/compare">;

const readModelList = cache(getModelList);
const readModelFailureRates = cache(getModelFailureRates);
const readGenerationFailureRates = cache(getGenerationFailureRates);

export async function generateMetadata({ searchParams }: CompareRouteProps): Promise<Metadata> {
  const { cars } = await searchParams;
  const foundCars = await readChosenCars(cars);
  const title = foundCars.length > 0 ? comparisonName(foundCars) : strings.compare.title;
  return { title, description: strings.compare.description };
}

export default async function CompareRoute({ searchParams }: CompareRouteProps) {
  await connection();
  const { cars } = await searchParams;
  const summaries = await readModelList();
  const foundCars = await readChosenCars(cars);
  const models = summaries.map(toHomeSearchModel);
  return <ComparePage models={models} cars={foundCars} />;
}

async function readChosenCars(cars: string | string[] | undefined): Promise<Car[]> {
  const summaries = await readModelList();
  const chosen = chosenCars(cars, summaries);
  const readCars = await Promise.all(chosen.map(readCar));
  return readCars.filter((car) => car !== null);
}

async function readCar(choice: CarChoice<ModelSummary>): Promise<Car | null> {
  const { model, generation } = choice;
  const failureRates = await readFailureRates(choice);
  if (!failureRates) {
    return null;
  }
  const key = carKey(model, generation);
  return toCar(key, failureRates);
}

function readFailureRates({ model, generation }: CarChoice<ModelSummary>) {
  const { makeSlug, modelSlug } = model;
  if (generation) {
    return readGenerationFailureRates(makeSlug, modelSlug, generation.slug);
  }
  return readModelFailureRates(makeSlug, modelSlug);
}
