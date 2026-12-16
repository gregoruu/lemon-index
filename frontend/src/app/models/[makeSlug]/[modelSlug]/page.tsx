import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FailureRateChart } from "@/components/FailureRateChart";
import { FailureRateTable } from "@/components/FailureRateTable";
import { VerdictSentence } from "@/components/VerdictSentence";
import { getModelFailureRates, type ModelFailureRates } from "@/lib/api/models";
import { methodNote } from "@/lib/methodNote";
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
  const { ageBands, years, overall } = failureRates;
  if (!overall) {
    return <NoResults name={name} />;
  }
  const note = methodNote(ageBands, years, overall);
  return (
    <main className="space-y-6">
      <header className="space-y-2">
        <ModelHeading name={name} />
        <VerdictSentence name={name} overall={overall} />
      </header>
      <FailureRateChart ageBands={ageBands} name={name} />
      <section className="space-y-4 pt-4">
        <h2 className="text-lg font-semibold">{strings.modelPage.allNumbers}</h2>
        <FailureRateTable ageBands={ageBands} />
        <p className="text-sm text-ink-secondary">{note}</p>
      </section>
    </main>
  );
}

function ModelHeading({ name }: { name: string }) {
  return <h1 className="text-4xl font-semibold">{name}</h1>;
}

function NoResults({ name }: { name: string }) {
  return (
    <main className="space-y-4">
      <ModelHeading name={name} />
      <p>{strings.modelPage.noAgeBands}</p>
    </main>
  );
}
