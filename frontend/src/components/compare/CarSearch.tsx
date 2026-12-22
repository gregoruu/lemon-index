"use client";

import { ResultName } from "@/components/ResultName";
import { ResultSparkline } from "@/components/ResultSparkline";
import { SearchResults } from "@/components/SearchResults";
import { useSearchList } from "@/hooks/useSearchList";
import { carKey, type CompareModel } from "@/lib/compare";
import { resultHref, searchCars, type CarResult } from "@/lib/homeSearch";
import { generationYears } from "@/lib/modelPage";
import { highestRate } from "@/lib/modelSearch";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type CarSearchProps = {
  models: CompareModel[];
  chosenKeys: string[];
  onPick: (key: string) => void;
  autoFocus: boolean;
  resultsClassName: string;
};

export function CarSearch({
  models,
  chosenKeys,
  onPick,
  autoFocus,
  resultsClassName,
}: CarSearchProps) {
  const search = useSearchList({ find: findCars, onPick: pick });
  const { inputRef, inputProps, results } = search;
  const highest = highestRate(results.map((result) => result.model));

  function findCars(query: string): CarResult[] {
    const mostShown = 7;
    const found = searchCars(models, query);
    const notChosen = found.filter((result) => !chosenKeys.includes(keyOf(result)));
    return notChosen.slice(0, mostShown);
  }

  function pick(result: CarResult) {
    onPick(keyOf(result));
  }

  return (
    <div className="relative h-full rounded-2xl border border-dashed border-neutral-300 bg-white/60 transition focus-within:border-solid focus-within:border-chart-model focus-within:bg-white">
      <SearchIcon />
      <input
        maxLength={100}
        ref={inputRef}
        {...inputProps}
        autoFocus={autoFocus}
        aria-label={strings.compare.addCar}
        placeholder={strings.compare.addCar}
        className="h-full w-full rounded-2xl bg-transparent pr-4 pl-12 text-base outline-none placeholder:text-neutral-500"
      />
      <SearchResults
        search={search}
        resultKey={resultHref}
        onOptionClick={pick}
        className={cn("z-40", resultsClassName)}
        renderOption={(result) => <CarOption result={result} highest={highest} />}
      />
    </div>
  );
}

function keyOf(result: CarResult): string {
  const generation = result.kind === "generation" ? result.generation : undefined;
  return carKey(result.model, generation);
}

function CarOption({ result, highest }: { result: CarResult; highest: number }) {
  const { make, model, ageBands } = result.model;
  return (
    <span className="flex min-h-11 items-center gap-3 px-3 py-2">
      {result.kind === "generation" ? (
        <>
          <ResultName make={make} name={`${model} ${result.generation.code}`} />
          <span className="text-sm whitespace-nowrap text-ink-secondary tabular-nums">
            {generationYears(result.generation)}
          </span>
        </>
      ) : (
        <>
          <ResultName make={make} name={model} />
          <ResultSparkline ageBands={ageBands} highest={highest} />
        </>
      )}
    </span>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-neutral-400"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}
