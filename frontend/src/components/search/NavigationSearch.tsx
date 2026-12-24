"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { flushSync } from "react-dom";
import { ResultName } from "@/components/search/ResultName";
import { SearchIcon } from "@/components/search/SearchIcon";
import { SearchResults } from "@/components/search/SearchResults";
import { Spinner } from "@/components/shared/Spinner";
import { useSearchList } from "@/hooks/useSearchList";
import type { SearchModels } from "@/hooks/useSearchModels";
import { resultHref, searchHome, type HomeSearchResult, type SearchableModel } from "@/lib/search/homeSearch";
import { generationYears } from "@/lib/model/modelPage";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type Result = HomeSearchResult<SearchableModel>;

export function NavigationSearch({ searchModels }: { searchModels: SearchModels }) {
  const texts = strings.siteNavigation;
  const router = useRouter();
  const [opening, startOpening] = useTransition();
  const { models, failed, load } = searchModels;
  const [openOnPhone, setOpenOnPhone] = useState(false);
  const search = useSearchList<Result>({
    find: (query) => searchHome(models ?? [], query, 7),
    onPick: openResult,
  });
  const { inputRef, inputProps } = search;
  const loading = !models && !failed;
  const shownSearch = { ...search, noMatchShown: search.noMatchShown && !loading };

  function openResult(result: Result) {
    startOpening(() => router.push(resultHref(result)));
    inputRef.current?.blur();
  }

  function openPhoneSearch() {
    flushSync(() => setOpenOnPhone(true));
    inputRef.current?.focus();
  }

  return (
    <>
      <button
        type="button"
        aria-label={texts.openSearch}
        onClick={openPhoneSearch}
        className="flex size-9 cursor-pointer items-center justify-center rounded-full text-ink outline-none focus-visible:ring-2 focus-visible:ring-chart-model sm:hidden"
      >
        <SearchIcon />
      </button>
      <div
        className={cn(
          "h-10 rounded-full border border-neutral-200 bg-white transition focus-within:border-chart-model sm:relative sm:w-60 lg:w-72",
          openOnPhone ? "max-sm:absolute max-sm:inset-x-0 max-sm:z-10" : "max-sm:hidden",
        )}
      >
        {opening ? (
          <Spinner className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink" />
        ) : (
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-400" />
        )}
        <input
          maxLength={100}
          ref={inputRef}
          {...inputProps}
          onFocus={() => {
            inputProps.onFocus();
            void load();
          }}
          onBlur={() => {
            inputProps.onBlur();
            setOpenOnPhone(false);
          }}
          aria-label={strings.home.searchLabel}
          placeholder={texts.search}
          className="h-full w-full rounded-full bg-transparent pr-4 pl-10 text-base outline-none placeholder:text-neutral-500 sm:text-sm"
        />
        <SearchResults
          search={shownSearch}
          resultKey={resultHref}
          noMatchText={failed ? texts.searchFailed : undefined}
          className="z-60 sm:left-auto sm:w-80"
          renderOption={(result) => (
            <NavigationOption result={result} onOpen={() => openResult(result)} />
          )}
        />
      </div>
    </>
  );
}

function NavigationOption({ result, onOpen }: { result: Result; onOpen: () => void }) {
  return (
    <Link
      href={resultHref(result)}
      onNavigate={(event) => {
        event.preventDefault();
        onOpen();
      }}
      prefetch={false}
      tabIndex={-1}
      className="flex min-h-11 items-center gap-4 px-3 py-2 no-underline"
    >
      <OptionContent result={result} />
    </Link>
  );
}

function OptionContent({ result }: { result: Result }) {
  switch (result.kind) {
    case "make":
      return (
        <>
          <span className="min-w-0 flex-1 text-base font-medium text-ink">{result.make}</span>
          <Detail>{strings.home.modelCount(result.modelCount)}</Detail>
        </>
      );
    case "model":
      return <ResultName make={result.model.make} name={result.model.model} />;
    case "generation":
      return (
        <>
          <ResultName
            make={result.model.make}
            name={`${result.model.model} ${result.generation.code}`}
          />
          <Detail>{generationYears(result.generation)}</Detail>
        </>
      );
  }
}

function Detail({ children }: { children: string }) {
  return (
    <span className="text-sm whitespace-nowrap text-ink-secondary tabular-nums">{children}</span>
  );
}
