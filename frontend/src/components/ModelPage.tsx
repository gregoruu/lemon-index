import { FailureRateChart } from "@/components/FailureRateChart";
import { FailureRateTable } from "@/components/FailureRateTable";
import { FaultGroups } from "@/components/FaultGroups";
import { ModelPageHeader } from "@/components/ModelPageHeader";
import type { ModelFailureRates } from "@/lib/api/models";
import { pageName } from "@/lib/modelPage";
import { strings } from "@/strings";

export function ModelPage({ failureRates }: { failureRates: ModelFailureRates }) {
  const name = pageName(failureRates);
  const { ageBands, faultGroups } = failureRates;
  const hasAgeBands = ageBands.length > 0;
  return (
    <main className="space-y-6">
      <ModelPageHeader failureRates={failureRates} />
      {hasAgeBands ? (
        <FailureRateChart ageBands={ageBands} name={name} />
      ) : (
        <p>{strings.modelPage.noAgeBands}</p>
      )}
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
