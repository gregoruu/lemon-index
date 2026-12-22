import { connection } from "next/server";
import { ModelSearch } from "@/components/ModelSearch";
import { DotBackground } from "@/components/ui/DotBackground";
import { getModelList } from "@/lib/api/models";
import { toHomeSearchModel } from "@/lib/homeSearch";
import { strings } from "@/strings";

export default async function Home() {
  await connection();
  const summaries = await getModelList();
  const models = summaries.map(toHomeSearchModel);
  return (
    <DotBackground className="-mx-4 overflow-visible px-4">
      <main className="flex min-h-[78svh] flex-col items-center justify-center pb-24">
        <h1 className="text-center text-5xl font-semibold tracking-tight sm:text-6xl">{strings.title}</h1>
        <p className="mt-4 max-w-xl text-center text-lg text-ink-secondary">{strings.home.description}</p>
        <div className="mt-10 flex w-full justify-center">
          <ModelSearch models={models} />
        </div>
      </main>
    </DotBackground>
  );
}
