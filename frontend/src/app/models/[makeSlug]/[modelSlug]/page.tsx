import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ModelPage } from "@/components/model/ModelPage";
import { getModelFailureRates } from "@/lib/api/models";
import { pageName } from "@/lib/model/modelPage";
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

export async function generateMetadata({
  params,
}: ModelPageProps): Promise<Metadata> {
  const { makeSlug, modelSlug } = await params;
  const failureRates = await findModel(makeSlug, modelSlug);
  const name = pageName(failureRates);
  const title = `${name} ${strings.modelPage.reliability}`;
  const description = strings.modelPage.description(name);
  return { title, description };
}

export default async function ModelRoute({ params }: ModelPageProps) {
  const { makeSlug, modelSlug } = await params;
  const failureRates = await findModel(makeSlug, modelSlug);
  return <ModelPage failureRates={failureRates} makeSlug={makeSlug} modelSlug={modelSlug} />;
}
