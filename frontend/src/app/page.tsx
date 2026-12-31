import { connection } from "next/server";
import { Suspense } from "react";
import { InspectionLine } from "@/components/home/InspectionLine";
import { InspectionRoad } from "@/components/home/InspectionRoad";
import { ModelSearch } from "@/components/search/ModelSearch";
import { FaultStory } from "@/components/home/FaultStory";
import { ScrollHint } from "@/components/home/ScrollHint";
import { RisingTitle } from "@/components/home/RisingTitle";
import { bodyShapeOf } from "@/lib/car/bodyShape";
import { inspectionYears, pageName } from "@/lib/model/modelPage";
import { LemonBand } from "@/components/ui/LemonBand";
import { shownAges } from "@/lib/home/ageCurve";
import { AgeCurve } from "@/components/home/AgeCurve";
import {
  getAverageCar,
  getFaultSubgroups,
  getModelFailureRates,
  getModelList,
  type ModelSummary,
} from "@/lib/api/models";
import { formatCount } from "@/lib/format";
import { toHomeSearchModel } from "@/lib/search/homeSearch";
import { linePicks, toLineCar, type LineCar, type LinePick } from "@/lib/home/inspectionLine";
import { strings } from "@/strings";

export default async function Home() {
  await connection();
  const summaries = await getModelList();
  const models = summaries.map(toHomeSearchModel);
  return (
    <main>
      <LemonBand className="z-50 flow-root pt-2 sm:pt-4">
        <RisingTitle text={strings.title} />
        <div className="relative z-50 mt-6 grid items-center gap-6 lg:grid-cols-[1fr_30rem] lg:gap-12">
          <p className="max-w-xl text-lg text-ink sm:text-xl">{strings.home.description}</p>
          <ModelSearch models={models} />
        </div>
        <div className="pt-10">
          <Suspense fallback={<EmptyLine />}>
            <LineOfCars />
          </Suspense>
        </div>
        <Suspense>
          <HintOfAges />
        </Suspense>
      </LemonBand>
      <Suspense>
        <AverageCarByAge />
      </Suspense>
      <Suspense>
        {summaries.length > 0 && <StoryOfFaults mostInspected={summaries[0]} />}
      </Suspense>
    </main>
  );
}

async function StoryOfFaults({ mostInspected }: { mostInspected: ModelSummary }) {
  const { makeSlug, modelSlug } = mostInspected;
  const failureRates = await getModelFailureRates(makeSlug, modelSlug);
  const total = failureRates?.registrationYearTotal;
  if (!failureRates?.faultGroups || !total) {
    return null;
  }
  const faultGroups = failureRates.faultGroups.slice(0, 5);
  const steps = await Promise.all(
    faultGroups.map(async (faultGroup) => {
      const subgroups = await getFaultSubgroups({ makeSlug, modelSlug }, faultGroup.code);
      return { faultGroup, subgroups: subgroups?.slice(0, 4) ?? [] };
    }),
  );
  return (
    <FaultStory
      name={pageName(failureRates)}
      href={`/models/${makeSlug}/${modelSlug}`}
      years={inspectionYears(failureRates.years)}
      inspectionResults={formatCount(total.vehicles)}
      bodyShape={bodyShapeOf(makeSlug, modelSlug)}
      steps={steps}
    />
  );
}

async function HintOfAges() {
  const averageCar = await getAverageCar();
  const ages = shownAges(averageCar.ages);
  return ages.length < 2 ? null : <ScrollHint href="#failures-by-age" />;
}

async function AverageCarByAge() {
  const averageCar = await getAverageCar();
  const ages = shownAges(averageCar.ages);
  if (ages.length < 2) {
    return null;
  }
  return <AgeCurve ages={ages} years={inspectionYears(averageCar.years)} />;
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
