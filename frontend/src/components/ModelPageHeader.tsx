import Link from "next/link";
import { DotBackground } from "@/components/ui/DotBackground";
import type { ModelFailureRates } from "@/lib/api/models";
import { formatCount } from "@/lib/format";
import { firstRegistered, inspectionResults, inspectionYears, pageName } from "@/lib/modelPage";
import { strings } from "@/strings";

export function ModelPageHeader({ failureRates }: { failureRates: ModelFailureRates }) {
  const texts = strings.modelPage;
  const { make, model, generation } = failureRates;
  const name = pageName(failureRates);
  const results = inspectionResults(failureRates.ageBands);
  const resultsText = formatCount(results);
  const yearsText = inspectionYears(failureRates.years);
  const registeredText = firstRegistered(generation);
  return (
    <DotBackground className="-mx-4 px-4 pt-4 pb-2">
      <header className="space-y-3">
        <Breadcrumb make={make} />
        <h1 className="min-h-[5rem] text-4xl font-semibold tracking-tight sm:min-h-0">
          {make} {model}
          {generation && (
            <>
              {" "}
              <span className="ml-1 font-normal text-neutral-500">{generation.code}</span>
            </>
          )}
        </h1>
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <p className="min-h-[9rem] max-w-2xl text-lg text-ink-secondary sm:min-h-[3.5rem]">
            {texts.description(name)}
          </p>
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm lg:pb-1">
            <Fact label={texts.inspectionResults} value={resultsText} />
            <Fact label={texts.inspectionYears} value={yearsText} />
            <Fact label={texts.firstRegistered} value={registeredText} />
          </dl>
        </div>
      </header>
    </DotBackground>
  );
}

function Breadcrumb({ make }: { make: string }) {
  return (
    <nav aria-label={strings.modelPage.breadcrumb} className="text-sm text-ink-secondary">
      <Link href="/" className="no-underline hover:text-ink">
        {strings.modelPage.models}
      </Link>
      <span className="px-2 text-neutral-300">/</span>
      <span>{make}</span>
    </nav>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-ink-secondary">{label}</dt>
      <dd className="mt-0.5 text-base font-medium tabular-nums">{value}</dd>
    </div>
  );
}
