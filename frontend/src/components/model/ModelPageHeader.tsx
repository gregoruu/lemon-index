import Link from "next/link";
import { CarModel } from "@/components/car/CarModel";
import { MakeLogo } from "@/components/make/MakeLogo";
import { Fact } from "@/components/shared/Fact";
import { LemonBand } from "@/components/ui/LemonBand";
import type { Generation, ModelFailureRates } from "@/lib/api/models";
import type { BodyShape } from "@/lib/car/bodyShape";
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
  bodyShape: BodyShape;
};

export function ModelPageHeader({ failureRates, makeSlug, bodyShape }: ModelPageHeaderProps) {
  const texts = strings.modelPage;
  const { make, generation } = failureRates;
  const hasMakePage = failureRates.ageBands.length > 0 || generation !== undefined;
  const makeHref = hasMakePage ? makePath(makeSlug) : undefined;
  const otherPages = otherPageGenerations(failureRates);
  const yearsText = inspectionYears(failureRates.years);
  const registeredText = firstRegistered(generation);
  return (
    <LemonBand className="grid gap-6 pt-1 [--band-below:8rem] lg:grid-cols-[1fr_26rem] lg:items-end">
      <header className="relative space-y-4">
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
        <div className="sm:flex sm:items-start sm:gap-5 lg:gap-4">
          <MakeLogo
            makeSlug={makeSlug}
            className="absolute top-0 right-0 size-10 sm:static sm:size-15 lg:size-12"
          />
          <div className="grid">
            <h1 className="display text-[clamp(2rem,11vw,3rem)] sm:text-6xl lg:text-5xl [grid-area:1/1]">
              <Title failureRates={failureRates} generation={generation} />
            </h1>
            {otherPages.map((otherGeneration) => (
              <p
                key={otherGeneration?.slug ?? "all"}
                aria-hidden="true"
                className="invisible display text-[clamp(2rem,11vw,3rem)] sm:text-6xl lg:text-5xl [grid-area:1/1]"
              >
                <Title failureRates={failureRates} generation={otherGeneration} />
              </p>
            ))}
          </div>
        </div>
        <div className="grid gap-4">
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
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <Fact label={texts.inspectionYears} value={yearsText} />
            <Fact label={texts.firstRegistered} value={registeredText} />
          </dl>
        </div>
      </header>
      <CarModel shape={bodyShape} className="hidden lg:-mt-6 lg:block lg:h-64" />
    </LemonBand>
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
          <span className="text-ink/55">{generation.code}</span>
        </>
      )}
    </>
  );
}

function Description({ failureRates, generation }: PageTextProps) {
  const name = nameOf(failureRates, generation);
  return <>{strings.modelPage.description(name)}</>;
}
