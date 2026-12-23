"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { HomeSearchOption } from "@/components/search/HomeSearchOption";
import { OpenButton } from "@/components/search/OpenButton";
import { SearchPlaceholder } from "@/components/search/SearchPlaceholder";
import { SearchResults } from "@/components/search/SearchResults";
import { useSearchList } from "@/hooks/useSearchList";
import {
  resultHref,
  searchHome,
  type HomeSearchModel,
  type HomeSearchResult,
} from "@/lib/search/homeSearch";
import { highestRate, modelName } from "@/lib/search/modelSearch";
import { strings } from "@/strings";

export function ModelSearch({ models }: { models: HomeSearchModel[] }) {
  const router = useRouter();
  const [opening, startOpening] = useTransition();
  const search = useSearchList({ find: (query) => searchHome(models, query, 8), onPick: openResult });
  const { inputRef, inputProps, query, results, activeResult, pickActive } = search;
  const modelsShown = results.flatMap((result) => (result.kind === "model" ? [result.model] : []));
  const highest = highestRate(modelsShown);
  const placeholderNames = models.slice(0, 8).map(modelName);
  const showPlaceholder = query.length === 0 && placeholderNames.length > 0;

  function openResult(result: HomeSearchResult) {
    const href = resultHref(result);
    startOpening(() => router.push(href));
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
        <OpenButton disabled={!activeResult} opening={opening} onOpen={pickActive} />
      </div>
      <SearchResults
        search={search}
        resultKey={resultHref}
        renderOption={(result) => (
          <HomeSearchOption
            result={result}
            highest={highest}
            onOpen={() => openResult(result)}
          />
        )}
      />
    </div>
  );
}
