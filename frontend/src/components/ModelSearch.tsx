"use client";

import { useRouter } from "next/navigation";
import { HomeSearchOption } from "@/components/HomeSearchOption";
import { SearchPlaceholder } from "@/components/SearchPlaceholder";
import { SearchResults } from "@/components/SearchResults";
import { useSearchList } from "@/hooks/useSearchList";
import {
  resultHref,
  searchHome,
  type HomeSearchModel,
  type HomeSearchResult,
} from "@/lib/homeSearch";
import { highestRate, modelName } from "@/lib/modelSearch";
import { strings } from "@/strings";

export function ModelSearch({ models }: { models: HomeSearchModel[] }) {
  const router = useRouter();
  const search = useSearchList({ find: (query) => searchHome(models, query, 8), onPick: openResult });
  const { inputRef, inputProps, query, results, activeResult, pickActive } = search;
  const modelsShown = results.flatMap((result) => (result.kind === "model" ? [result.model] : []));
  const highest = highestRate(modelsShown);
  const placeholderNames = models.slice(0, 8).map(modelName);
  const showPlaceholder = query.length === 0 && placeholderNames.length > 0;

  function openResult(result: HomeSearchResult) {
    const href = resultHref(result);
    router.push(href);
  }

  return (
    <div className="relative w-full max-w-xl">
      <div className="relative h-14 overflow-hidden rounded-full bg-white shadow-[0_2px_3px_-1px_rgba(0,0,0,0.1),0_1px_0_0_rgba(25,28,33,0.02),0_0_0_1px_rgba(25,28,33,0.08)] transition focus-within:shadow-[0_0_0_2px_rgba(37,125,224,0.5)]">
        <input
          maxLength={100}
          ref={inputRef}
          {...inputProps}
          aria-label={strings.home.searchLabel}
          className="relative z-10 h-full w-full rounded-full border-none bg-transparent pr-16 pl-6 text-lg text-ink outline-none"
        />
        {showPlaceholder && <SearchPlaceholder names={placeholderNames} />}
        <button
          type="button"
          aria-label={strings.home.open}
          onMouseDown={(event) => event.preventDefault()}
          onClick={pickActive}
          disabled={!activeResult}
          className="absolute top-1/2 right-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-900 text-white transition disabled:bg-neutral-200"
        >
          <ArrowIcon />
        </button>
      </div>
      <SearchResults
        search={search}
        resultKey={resultHref}
        renderOption={(result) => <HomeSearchOption result={result} highest={highest} />}
      />
    </div>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 18 6-6" />
      <path d="m13 6 6 6" />
    </svg>
  );
}
