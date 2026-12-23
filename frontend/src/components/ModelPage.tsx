import type { ReactNode } from "react";
import { ChartCard } from "@/components/ChartCard";
import { FailureRateTable } from "@/components/FailureRateTable";
import { FaultGroups } from "@/components/FaultGroups";
import { ModelPageHeader } from "@/components/ModelPageHeader";
import type { ModelFailureRates } from "@/lib/api/models";
import { carKey } from "@/lib/compare";
import { yearSpans } from "@/lib/registrationYears";
import { strings } from "@/strings";

type ModelPageProps = {
  failureRates: ModelFailureRates;
  makeSlug: string;
  modelSlug: string;
};

export function ModelPage({ failureRates, makeSlug, modelSlug }: ModelPageProps) {
  const { registrationYears, generations, generation, faultGroups } = failureRates;
  const car = carKey({ makeSlug, modelSlug }, generation);
  const spans = yearSpans(registrationYears, generations);
  const hasYears = spans.length > 0;
  return (
    <main className="space-y-6">
      <ModelPageHeader failureRates={failureRates} makeSlug={makeSlug} />
      <ChartCard failureRates={failureRates} makeSlug={makeSlug} modelSlug={modelSlug} />
      <div className="min-h-svh space-y-6">
        {faultGroups && (
          <Card>
            <FaultGroups key={car} faultGroups={faultGroups} car={car} />
          </Card>
        )}
        {hasYears && (
          <Card>
            <section className="space-y-4">
              <h2 className="text-lg font-semibold">{strings.modelPage.allNumbers}</h2>
              <FailureRateTable spans={spans} />
            </section>
          </Card>
        )}
      </div>
    </main>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-3xl border border-neutral-200 bg-white p-6">{children}</div>;
}
