import type { Metadata } from "next";
import { connection } from "next/server";
import { cache } from "react";
import { ComparePage } from "@/components/compare/ComparePage";
import { getModelFailureRates, getModelList, type ModelSummary } from "@/lib/api/models";
import { carKey, chosenModels, comparisonName, toCar, toCompareModel, type Car } from "@/lib/compare";
import { strings } from "@/strings";

type CompareRouteProps = PageProps<"/compare">;

const readModelList = cache(getModelList);
const readModelFailureRates = cache(getModelFailureRates);

export async function generateMetadata({ searchParams }: CompareRouteProps): Promise<Metadata> {
  const { cars } = await searchParams;
  const chosenCars = await readChosenCars(cars);
  const title = chosenCars.length > 0 ? comparisonName(chosenCars) : strings.compare.title;
  return { title, description: strings.compare.description };
}

export default async function CompareRoute({ searchParams }: CompareRouteProps) {
  await connection();
  const { cars } = await searchParams;
  const summaries = await readModelList();
  const chosenCars = await readChosenCars(cars);
  const models = summaries.map(toCompareModel);
  return <ComparePage models={models} cars={chosenCars} />;
}

async function readChosenCars(cars: string | string[] | undefined): Promise<Car[]> {
  const summaries = await readModelList();
  const chosen = chosenModels(cars, summaries);
  const readCars = await Promise.all(chosen.map(readCar));
  return readCars.filter((car) => car !== null);
}

async function readCar(summary: ModelSummary): Promise<Car | null> {
  const failureRates = await readModelFailureRates(summary.makeSlug, summary.modelSlug);
  if (!failureRates) {
    return null;
  }
  const key = carKey(summary);
  return toCar(key, failureRates);
}
