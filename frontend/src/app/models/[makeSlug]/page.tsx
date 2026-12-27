import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { MakeModelList } from "@/components/make/MakeModelList";
import { MakePageHeader } from "@/components/make/MakePageHeader";
import { getMakeModels } from "@/lib/api/models";
import { isSlug } from "@/lib/slug";
import { strings } from "@/strings";

type MakePageProps = PageProps<"/models/[makeSlug]">;

const readMakeModels = cache(getMakeModels);

async function findMake(makeSlug: string) {
  if (!isSlug(makeSlug)) {
    notFound();
  }
  const makeModels = await readMakeModels(makeSlug);
  if (!makeModels) {
    notFound();
  }
  return makeModels;
}

export async function generateMetadata({ params }: MakePageProps): Promise<Metadata> {
  const { makeSlug } = await params;
  const { make } = await findMake(makeSlug);
  const title = strings.makePage.title(make);
  const description = strings.makePage.description(make);
  return { title, description };
}

export default async function MakeRoute({ params }: MakePageProps) {
  await connection();
  const { makeSlug } = await params;
  const makeModels = await findMake(makeSlug);
  return (
    <main className="space-y-6">
      <MakePageHeader makeModels={makeModels} />
      <MakeModelList makeModels={makeModels} />
    </main>
  );
}
