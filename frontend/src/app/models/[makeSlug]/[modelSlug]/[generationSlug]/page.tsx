import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ModelPage } from "@/components/model/ModelPage";
import { getGenerationFailureRates } from "@/lib/api/models";
import { pageName } from "@/lib/model/modelPage";
import { isSlug } from "@/lib/slug";
import { strings } from "@/strings";

type GenerationPageProps = PageProps<"/models/[makeSlug]/[modelSlug]/[generationSlug]">;

const readGenerationFailureRates = cache(getGenerationFailureRates);

async function findGeneration(makeSlug: string, modelSlug: string, generationSlug: string) {
  const isGenerationAddress = isSlug(makeSlug) && isSlug(modelSlug) && isSlug(generationSlug);
  if (!isGenerationAddress) {
    notFound();
  }
  const failureRates = await readGenerationFailureRates(makeSlug, modelSlug, generationSlug);
  if (!failureRates) {
    notFound();
  }
  return failureRates;
}

export async function generateMetadata({ params }: GenerationPageProps): Promise<Metadata> {
  const { makeSlug, modelSlug, generationSlug } = await params;
  const failureRates = await findGeneration(makeSlug, modelSlug, generationSlug);
  const name = pageName(failureRates);
  const title = `${name} ${strings.modelPage.reliability}`;
  const description = strings.modelPage.description(name);
  return { title, description };
}

export default async function GenerationRoute({ params }: GenerationPageProps) {
  const { makeSlug, modelSlug, generationSlug } = await params;
  const failureRates = await findGeneration(makeSlug, modelSlug, generationSlug);
  return <ModelPage failureRates={failureRates} makeSlug={makeSlug} modelSlug={modelSlug} />;
}
