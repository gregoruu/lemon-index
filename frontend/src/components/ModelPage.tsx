import { ChartCard } from "@/components/ChartCard";
import { FailureRateTable } from "@/components/FailureRateTable";
import { FaultGroups } from "@/components/FaultGroups";
import { ModelPageHeader } from "@/components/ModelPageHeader";
import type { ModelFailureRates } from "@/lib/api/models";
import { strings } from "@/strings";

type ModelPageProps = {
  failureRates: ModelFailureRates;
  makeSlug: string;
  modelSlug: string;
};

export function ModelPage({ failureRates, makeSlug, modelSlug }: ModelPageProps) {
  const { ageBands, faultGroups } = failureRates;
  const hasAgeBands = ageBands.length > 0;
  return (
    <main className="space-y-6">
      <ModelPageHeader failureRates={failureRates} />
      <ChartCard failureRates={failureRates} makeSlug={makeSlug} modelSlug={modelSlug} />
      {hasAgeBands && faultGroups && <FaultGroups faultGroups={faultGroups} />}
      {hasAgeBands && (
        <section className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold">{strings.modelPage.allNumbers}</h2>
          <FailureRateTable ageBands={ageBands} />
        </section>
      )}
    </main>
  );
}
