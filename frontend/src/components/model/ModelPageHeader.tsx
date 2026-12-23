import Link from "next/link";
import { Fact } from "@/components/shared/Fact";
import { DotBackground } from "@/components/ui/DotBackground";
import type { Generation, ModelFailureRates } from "@/lib/api/models";
import {
  firstRegistered,
  inspectionYears,
  makePath,
  nameOf,
  otherPageGenerations,
} from "@/lib/model/modelPage";
import { strings } from "@/strings";

type ModelPageHeaderProps = {
  failureRates: ModelFailureRates;
  makeSlug: string;
};

export function ModelPageHeader({ failureRates, makeSlug }: ModelPageHeaderProps) {
  const texts = strings.modelPage;
  const { make, generation } = failureRates;
  const hasMakePage = failureRates.ageBands.length > 0 || generation !== undefined;
  const makeHref = hasMakePage ? makePath(makeSlug) : undefined;
  const otherPages = otherPageGenerations(failureRates);
  const yearsText = inspectionYears(failureRates.years);
  const registeredText = firstRegistered(generation);
  return (
    <DotBackground className="-mx-4 px-4 pt-1">
      <header className="space-y-3">
        <div className="h-6">
          {makeHref && (
            <Link
              href={makeHref}
              className="inline-flex items-center gap-2 no-underline hover:underline"
            >
              <BackArrow />
              {texts.allMakeModels(make)}
            </Link>
          )}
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
            <Fact label={texts.inspectionYears} value={yearsText} />
            <Fact label={texts.firstRegistered} value={registeredText} />
          </dl>
        </div>
      </header>
    </DotBackground>
  );
}

function BackArrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5m6 6-6-6 6-6" />
    </svg>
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
