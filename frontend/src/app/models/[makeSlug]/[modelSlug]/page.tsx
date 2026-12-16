import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FailureRateTable } from "@/components/FailureRateTable";
import {
  getModelFailureRates,
  type AgeBandFailureRate,
  type ModelFailureRates,
} from "@/lib/api/models";
import { isSlug } from "@/lib/slug";
import { strings } from "@/strings";

type ModelPageProps = PageProps<"/models/[makeSlug]/[modelSlug]">;

const readModelFailureRates = cache(getModelFailureRates);

async function findModel(makeSlug: string, modelSlug: string) {
  const isModelAddress = isSlug(makeSlug) && isSlug(modelSlug);
  if (!isModelAddress) {
    notFound();
  }
  const failureRates = await readModelFailureRates(makeSlug, modelSlug);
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
  const { makeSlug, modelSlug } = await params;
  const failureRates = await findModel(makeSlug, modelSlug);
  const name = modelName(failureRates);
  const title = `${name} ${strings.modelPage.reliability}`;
  return { title };
}

export default async function ModelPage({ params }: ModelPageProps) {
  const { makeSlug, modelSlug } = await params;
  const failureRates = await findModel(makeSlug, modelSlug);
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
