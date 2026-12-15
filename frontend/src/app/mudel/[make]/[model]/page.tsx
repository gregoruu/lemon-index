import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FailureRateTable } from "@/components/FailureRateTable";
import {
  getModelFailureRates,
  type AgeBandFailureRate,
  type ModelFailureRates,
} from "@/lib/api/models";
import { strings } from "@/strings";

type ModelPageProps = PageProps<"/mudel/[make]/[model]">;

const readModelFailureRates = cache(getModelFailureRates);

async function findModel(make: string, model: string) {
  const failureRates = await readModelFailureRates(make, model);
  if (!failureRates) {
    notFound();
  }
  return failureRates;
}

function modelName(failureRates: ModelFailureRates) {
  return `${failureRates.make} ${failureRates.model}`;
}

export async function generateMetadata({
  params,
}: ModelPageProps): Promise<Metadata> {
  const { make, model } = await params;
  const failureRates = await findModel(make, model);
  const name = modelName(failureRates);
  const title = `${name} ${strings.modelPage.reliability}`;
  return { title };
}

export default async function ModelPage({ params }: ModelPageProps) {
  const encodedParams = await params;
  const make = decodeURIComponent(encodedParams.make);
  const model = decodeURIComponent(encodedParams.model);
  const failureRates = await findModel(make, model);
  const name = modelName(failureRates);
  const yearsLabel = inspectionYearsLabel(failureRates.years);
  const years = failureRates.years.join(", ");
  const inspectionYears = `${yearsLabel}: ${years}`;
  return (
    <main className="space-y-4">
      <h1>{name}</h1>
      <p>{strings.modelPage.intro}</p>
      <p>{inspectionYears}</p>
      <AgeBands ageBands={failureRates.ageBands} />
      <p className="text-sm">{strings.modelPage.minimumVehicles}</p>
    </main>
  );
}

function inspectionYearsLabel(years: number[]) {
  if (years.length === 1) {
    return strings.modelPage.inspectionYear;
  }
  return strings.modelPage.inspectionYears;
}

function AgeBands({ ageBands }: { ageBands: AgeBandFailureRate[] }) {
  if (ageBands.length === 0) {
    return <p>{strings.modelPage.noAgeBands}</p>;
  }
  return <FailureRateTable ageBands={ageBands} />;
}
