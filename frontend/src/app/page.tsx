import { connection } from "next/server";
import { Suspense } from "react";
import { InspectionLine } from "@/components/home/InspectionLine";
import { InspectionRoad } from "@/components/home/InspectionRoad";
import { ModelSearch } from "@/components/search/ModelSearch";
import { DotBackground } from "@/components/ui/DotBackground";
import { getModelFailureRates, getModelList } from "@/lib/api/models";
import { toHomeSearchModel } from "@/lib/search/homeSearch";
import { linePicks, toLineCar, type LineCar, type LinePick } from "@/lib/home/inspectionLine";
import { strings } from "@/strings";

export default async function Home() {
  await connection();
  const summaries = await getModelList();
  const models = summaries.map(toHomeSearchModel);
  return (
    <main>
      <DotBackground className="z-50 -mx-4 overflow-visible px-4">
        <div className="flex flex-col items-center pt-8 pb-10 sm:pt-12">
          <h1 className="text-center text-5xl font-semibold tracking-tight sm:text-6xl">{strings.title}</h1>
          <p className="mt-4 max-w-xl text-center text-lg text-ink-secondary">{strings.home.description}</p>
          <div className="mt-10 flex w-full justify-center">
            <ModelSearch models={models} />
          </div>
        </div>
      </DotBackground>
      <Suspense fallback={<EmptyLine />}>
        <LineOfCars />
      </Suspense>
    </main>
  );
}

async function LineOfCars() {
  const readCars = await Promise.all(linePicks.map(readLineCar));
  const cars = readCars.filter((car) => car !== undefined);
  if (cars.length === 0) {
    return null;
  }
  return <InspectionLine cars={cars} />;
}

async function readLineCar(pick: LinePick): Promise<LineCar | undefined> {
  const failureRates = await getModelFailureRates(pick.makeSlug, pick.modelSlug);
  return failureRates ? toLineCar(pick, failureRates) : undefined;
}

function EmptyLine() {
  return (
    <div className="pt-24">
      <InspectionRoad />
    </div>
  );
}
