import Link from "next/link";
import { DotBackground } from "@/components/ui/DotBackground";
import type { Generation, ModelFailureRates } from "@/lib/api/models";
import { carKey, compareHref } from "@/lib/compare";
import { formatCount } from "@/lib/format";
import {
  firstRegistered,
  inspectionResults,
  inspectionYears,
  nameOf,
  otherPageGenerations,
} from "@/lib/modelPage";
import { strings } from "@/strings";

type ModelPageHeaderProps = {
  failureRates: ModelFailureRates;
  makeSlug: string;
  modelSlug: string;
};

export function ModelPageHeader({ failureRates, makeSlug, modelSlug }: ModelPageHeaderProps) {
  const texts = strings.modelPage;
  const { make, generation } = failureRates;
  const otherPages = otherPageGenerations(failureRates);
  const results = inspectionResults(failureRates.ageBands);
  const resultsText = formatCount(results);
  const yearsText = inspectionYears(failureRates.years);
  const canCompare = failureRates.ageBands.length > 0;
  const compareAddress = compareHref([carKey({ makeSlug, modelSlug })]);
  const registeredText = firstRegistered(generation);
  return (
    <DotBackground className="-mx-4 px-4 pt-1">
      <header className="space-y-3">
        <div className="flex justify-between gap-4 text-sm">
          <Breadcrumb make={make} />
          {canCompare && <Link href={compareAddress}>{texts.compare}</Link>}
        </div>
        <div className="grid">
          <h1 className="text-4xl font-semibold tracking-tight [grid-area:1/1]">
            <Title failureRates={failureRates} generation={generation} />
          </h1>
          {otherPages.map((otherGeneration) => (
            <p
              key={otherGeneration?.slug ?? "all"}
              aria-hidden="true"
              className="invisible text-4xl font-semibold tracking-tight [grid-area:1/1]"
            >
              <Title failureRates={failureRates} generation={otherGeneration} />
            </p>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="grid max-w-2xl text-lg text-ink-secondary sm:min-h-[3.5rem]">
            <p className="[grid-area:1/1]">
              <Description failureRates={failureRates} generation={generation} />
            </p>
            {otherPages.map((otherGeneration) => (
              <p
                key={otherGeneration?.slug ?? "all"}
                aria-hidden="true"
                className="invisible [grid-area:1/1]"
              >
                <Description failureRates={failureRates} generation={otherGeneration} />
              </p>
            ))}
          </div>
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

type PageTextProps = {
  failureRates: ModelFailureRates;
  generation: Generation | undefined;
};

function Title({ failureRates, generation }: PageTextProps) {
  return (
    <>
      {failureRates.make} {failureRates.model}
      {generation && (
        <>
          {" "}
          <span className="font-normal text-neutral-500">{generation.code}</span>
        </>
      )}
    </>
  );
}

function Description({ failureRates, generation }: PageTextProps) {
  const name = nameOf(failureRates, generation);
  return <>{strings.modelPage.description(name)}</>;
}

function Breadcrumb({ make }: { make: string }) {
  return (
    <nav aria-label={strings.modelPage.breadcrumb} className="text-ink-secondary">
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
