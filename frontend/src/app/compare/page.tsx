import type { Metadata } from "next";
import { connection } from "next/server";
import { cache } from "react";
import { ComparePage } from "@/components/compare/ComparePage";
import { getModelFailureRates, getModelList, type ModelSummary } from "@/lib/api/models";
import { carKey, chosenModels, comparisonName, toCar, toCompareModel, type Car } from "@/lib/compare";
import { strings } from "@/strings";

type CompareRouteProps = PageProps<"/compare">;

const readModelList = cache(getModelList);

export async function generateMetadata({ searchParams }: CompareRouteProps): Promise<Metadata> {
  const { cars } = await searchParams;
  const summaries = await readModelList();
  const chosen = chosenModels(cars, summaries);
  const title = chosen.length > 0 ? comparisonName(chosen) : strings.compare.title;
  return { title, description: strings.compare.description };
}

export default async function CompareRoute({ searchParams }: CompareRouteProps) {
  await connection();
  const { cars } = await searchParams;
  const summaries = await readModelList();
  const chosen = chosenModels(cars, summaries);
  const readCars = await Promise.all(chosen.map(readCar));
  const foundCars = readCars.filter((car) => car !== null);
  const models = summaries.map(toCompareModel);
  return <ComparePage models={models} cars={foundCars} />;
}

async function readCar(summary: ModelSummary): Promise<Car | null> {
  const failureRates = await getModelFailureRates(summary.makeSlug, summary.modelSlug);
  if (!failureRates) {
    return null;
  }
  const key = carKey(summary);
  return toCar(key, failureRates);
}
