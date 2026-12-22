import { ElevatedCard } from "@/components/ElevatedCard";
import { FailureRateChart } from "@/components/FailureRateChart";
import { FailureRateSummary } from "@/components/FailureRateSummary";
import { GenerationTabs } from "@/components/GenerationTabs";
import type { Generation, ModelFailureRates } from "@/lib/api/models";
import { nameOf } from "@/lib/modelPage";
import { strings } from "@/strings";

type ChartCardProps = {
  failureRates: ModelFailureRates;
  makeSlug: string;
  modelSlug: string;
};

export function ChartCard({ failureRates, makeSlug, modelSlug }: ChartCardProps) {
  const { registrationYears, registrationYearTotal, generations, generation } = failureRates;
  const modelName = nameOf(failureRates, undefined);
  const hasYears = registrationYears.length > 0;
  const hasGenerations = generations.length > 0;
  return (
    <ElevatedCard>
      <div className="space-y-3 p-3 pb-2 sm:p-6 sm:pb-2">
        <div className="h-26 sm:h-12">
          {hasYears && (
            <FailureRateSummary
              modelName={modelName}
              generationCode={generation?.code}
              total={registrationYearTotal}
            />
          )}
        </div>
        <div className="h-[clamp(300px,100svh_-_500px,560px)]">
          {hasYears ? (
            <FailureRateChart
              registrationYears={registrationYears}
              modelName={modelName}
              generations={generations}
              generation={generation}
            />
          ) : (
            <NoResults />
          )}
        </div>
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
    </ElevatedCard>
  );
}

function NoResults() {
  return (
    <p className="flex h-full items-center justify-center text-center text-ink-secondary">
      {strings.registrationYears.noResults}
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
