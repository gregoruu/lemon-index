import { FailureRateChart } from "@/components/FailureRateChart";
import { GenerationTabs } from "@/components/GenerationTabs";
import type { Generation, ModelFailureRates } from "@/lib/api/models";
import { pageName } from "@/lib/modelPage";
import { strings } from "@/strings";

type ChartCardProps = {
  failureRates: ModelFailureRates;
  makeSlug: string;
  modelSlug: string;
};

export function ChartCard({ failureRates, makeSlug, modelSlug }: ChartCardProps) {
  const { ageBands, generations, generation } = failureRates;
  const name = pageName(failureRates);
  const hasAgeBands = ageBands.length > 0;
  const hasGenerations = generations.length > 0;
  return (
    <section className="rounded-3xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]">
      <div className="p-3 pb-2 sm:p-6 sm:pb-2">
        {hasAgeBands ? <FailureRateChart ageBands={ageBands} name={name} /> : <NoResults />}
      </div>
      {hasGenerations && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 px-4 py-3">
          <GenerationTabs
            makeSlug={makeSlug}
            modelSlug={modelSlug}
            generations={generations}
            activeSlug={generation?.slug}
          />
          {generation && <GenerationSource generation={generation} />}
        </div>
      )}
    </section>
  );
}

function NoResults() {
  return (
    <p className="flex h-[clamp(360px,100svh_-_424px,620px)] items-center justify-center text-center text-ink-secondary">
      {strings.modelPage.noAgeBands}
    </p>
  );
}

function GenerationSource({ generation }: { generation: Generation }) {
  return (
    <a href={generation.source} className="px-2 text-xs text-ink-secondary">
      {strings.chartCard.generationSource}
    </a>
  );
}
