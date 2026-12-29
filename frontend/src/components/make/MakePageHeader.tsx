import { MakeLogo } from "@/components/make/MakeLogo";
import { Fact } from "@/components/shared/Fact";
import { LemonBand } from "@/components/ui/LemonBand";
import type { MakeModels } from "@/lib/api/models";
import { formatCount } from "@/lib/format";
import { makeInspectionResults } from "@/lib/make/makePage";
import { strings } from "@/strings";

export function MakePageHeader({ makeModels }: { makeModels: MakeModels }) {
  const texts = strings.makePage;
  const { make, makeSlug, models } = makeModels;
  const modelCount = formatCount(models.length);
  const results = makeInspectionResults(models);
  const resultsText = formatCount(results);
  return (
    <LemonBand className="pt-6 [--band-below:5rem] sm:pt-10">
      <header className="space-y-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-6">
          <MakeLogo makeSlug={makeSlug} className="size-12 sm:size-20" />
          <h1 className="display text-[clamp(2rem,11vw,3rem)] sm:text-7xl">{make}</h1>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <p className="max-w-2xl text-lg text-ink-secondary">{texts.description(make)}</p>
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm lg:pb-1">
            <Fact label={texts.models} value={modelCount} />
            <Fact label={texts.inspectionResults} value={resultsText} />
          </dl>
        </div>
      </header>
    </LemonBand>
  );
}
