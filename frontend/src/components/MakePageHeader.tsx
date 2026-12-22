import { Breadcrumb } from "@/components/Breadcrumb";
import { Fact } from "@/components/Fact";
import { DotBackground } from "@/components/ui/DotBackground";
import type { MakeModels } from "@/lib/api/models";
import { formatCount } from "@/lib/format";
import { makeInspectionResults } from "@/lib/makePage";
import { strings } from "@/strings";

export function MakePageHeader({ makeModels }: { makeModels: MakeModels }) {
  const texts = strings.makePage;
  const { make, models } = makeModels;
  const modelCount = formatCount(models.length);
  const results = makeInspectionResults(models);
  const resultsText = formatCount(results);
  return (
    <DotBackground className="-mx-4 px-4 pt-1 pb-2">
      <header className="space-y-3">
        <Breadcrumb make={make} />
        <h1 className="text-4xl font-semibold tracking-tight">{make}</h1>
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <p className="max-w-2xl text-lg text-ink-secondary">{texts.description(make)}</p>
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm lg:pb-1">
            <Fact label={texts.models} value={modelCount} />
            <Fact label={texts.inspectionResults} value={resultsText} />
          </dl>
        </div>
      </header>
    </DotBackground>
  );
}
