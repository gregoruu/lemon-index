import Link from "next/link";
import type { ReactNode } from "react";
import { ResultName } from "@/components/search/ResultName";
import { ResultSparkline } from "@/components/search/ResultSparkline";
import { formatCount } from "@/lib/format";
import {
  resultHref,
  type GenerationResult,
  type HomeSearchModel,
  type HomeSearchResult,
  type MakeResult,
} from "@/lib/search/homeSearch";
import { generationYears } from "@/lib/model/modelPage";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type HomeSearchOptionProps = {
  result: HomeSearchResult;
  highest: number;
  onOpen: () => void;
};

export function HomeSearchOption({ result, highest, onOpen }: HomeSearchOptionProps) {
  const href = resultHref(result);
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        onOpen();
      }}
      prefetch={false}
      tabIndex={-1}
      className="flex min-h-12 items-center gap-4 px-4 py-2.5 no-underline"
    >
      <OptionContent result={result} highest={highest} />
    </Link>
  );
}

function OptionContent({ result, highest }: Omit<HomeSearchOptionProps, "onOpen">) {
  switch (result.kind) {
    case "make":
      return <MakeContent result={result} />;
    case "model":
      return <ModelContent model={result.model} highest={highest} />;
    case "generation":
      return <GenerationContent result={result} />;
  }
}

function MakeContent({ result }: { result: MakeResult }) {
  return (
    <>
      <span className="min-w-0 flex-1 text-base font-medium text-ink">{result.make}</span>
      <Detail>{strings.home.modelCount(result.modelCount)}</Detail>
    </>
  );
}

function ModelContent({ model, highest }: { model: HomeSearchModel; highest: number }) {
  return (
    <>
      <ResultName make={model.make} name={model.model} />
      <ResultSparkline ageBands={model.ageBands} highest={highest} />
      <Detail className="hidden sm:inline">
        {formatCount(model.inspectionResults)}
        {strings.home.inspectionResults}
      </Detail>
    </>
  );
}

function GenerationContent({ result }: { result: GenerationResult }) {
  const { model, generation } = result;
  const name = `${model.model} ${generation.code}`;
  const years = generationYears(generation);
  return (
    <>
      <ResultName make={model.make} name={name} />
      <Detail>{years}</Detail>
    </>
  );
}

function Detail({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "text-right text-sm whitespace-nowrap text-ink-secondary tabular-nums sm:w-44",
        className,
      )}
    >
      {children}
    </span>
  );
}
