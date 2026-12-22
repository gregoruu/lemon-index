"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ResultSparkline } from "@/components/ResultSparkline";
import { SearchPlaceholder } from "@/components/SearchPlaceholder";
import { formatCount } from "@/lib/format";
import { modelHref, modelName, searchModels, type SearchModel } from "@/lib/modelSearch";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

export function ModelSearch({ models }: { models: SearchModel[] }) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const results = searchModels(models, query, 8);
  const typed = query.trim();
  const resultsShown = open && typed.length > 0;
  const listShown = resultsShown && results.length > 0;
  const noMatchShown = resultsShown && results.length === 0;
  const activeModel = results[activeIndex];
  const placeholderNames = models.slice(0, 8).map(modelName);
  const showPlaceholder = query.length === 0 && placeholderNames.length > 0;

  useEffect(() => {
    const typedBeforeHydration = inputRef.current?.value ?? "";
    if (typedBeforeHydration.length > 0) {
      setQuery(typedBeforeHydration);
      setOpen(true);
    }
  }, []);

  function change(value: string) {
    setQuery(value);
    setActiveIndex(0);
    setOpen(true);
  }

  function openModel(model: SearchModel | undefined) {
    if (!model) {
      return;
    }
    const href = modelHref(model);
    router.push(href);
  }

  function moveActive(step: number) {
    const lastIndex = Math.max(results.length - 1, 0);
    const nextIndex = Math.min(Math.max(activeIndex + step, 0), lastIndex);
    setActiveIndex(nextIndex);
    const nextOption = document.getElementById(optionId(listId, nextIndex));
    nextOption?.scrollIntoView({ block: "nearest" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (resultsShown) {
        moveActive(1);
      } else {
        setOpen(true);
      }
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    }
    if (event.key === "Enter" && resultsShown) {
      event.preventDefault();
      openModel(activeModel);
    }
    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  const activeOptionId = listShown ? optionId(listId, activeIndex) : undefined;
  return (
    <div className="relative w-full max-w-xl">
      <div className="relative h-14 overflow-hidden rounded-full bg-white shadow-[0_2px_3px_-1px_rgba(0,0,0,0.1),0_1px_0_0_rgba(25,28,33,0.02),0_0_0_1px_rgba(25,28,33,0.08)] transition focus-within:shadow-[0_0_0_2px_rgba(37,125,224,0.5)]">
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => change(event.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          role="combobox"
          aria-label={strings.home.searchLabel}
          aria-autocomplete="list"
          aria-expanded={listShown}
          aria-controls={listShown ? listId : undefined}
          aria-activedescendant={activeOptionId}
          autoComplete="off"
          spellCheck={false}
          className="relative z-10 h-full w-full rounded-full border-none bg-transparent pr-16 pl-6 text-lg text-ink outline-none"
        />
        {showPlaceholder && <SearchPlaceholder names={placeholderNames} />}
        <button
          type="button"
          aria-label={strings.home.open}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => openModel(activeModel)}
          disabled={!activeModel}
          className="absolute top-1/2 right-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-900 text-white transition disabled:bg-neutral-200"
        >
          <ArrowIcon />
        </button>
      </div>
      {listShown && (
        <Results listId={listId} results={results} activeIndex={activeIndex} onHover={setActiveIndex} />
      )}
      <div role="status">
        {noMatchShown && (
          <Panel>
            <p className="px-4 py-3 text-ink-secondary">{strings.home.noMatch(typed)}</p>
          </Panel>
        )}
      </div>
    </div>
  );
}

function optionId(listId: string, index: number): string {
  return `${listId}-${index}`;
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-lg">
      {children}
    </div>
  );
}

function Results({
  listId,
  results,
  activeIndex,
  onHover,
}: {
  listId: string;
  results: SearchModel[];
  activeIndex: number;
  onHover: (index: number) => void;
}) {
  const highest = highestRate(results);
  return (
    <Panel>
      <ul id={listId} role="listbox" aria-label={strings.home.results}>
        {results.map((model, index) => (
          <li key={modelHref(model)} id={optionId(listId, index)} role="option" aria-selected={index === activeIndex}>
            <Link
              href={modelHref(model)}
              prefetch={false}
              tabIndex={-1}
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => onHover(index)}
              className={cn(
                "flex items-center gap-4 rounded-xl px-4 py-2.5 no-underline",
                index === activeIndex && "bg-neutral-100",
              )}
            >
              <span className="min-w-0 flex-1 text-base text-ink">
                <span className="text-ink-secondary">{model.make}</span>{" "}
                <span className="font-medium">{model.model}</span>
              </span>
              <ResultSparkline ageBands={model.ageBands} highest={highest} />
              <span className="hidden w-44 text-right text-sm whitespace-nowrap text-ink-secondary tabular-nums sm:inline">
                {formatCount(model.inspectionResults)}
                {strings.home.inspectionResults}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function highestRate(results: SearchModel[]): number {
  let highest = 0.05;
  for (const model of results) {
    for (const ageBand of model.ageBands) {
      highest = Math.max(highest, ageBand.failureRate, ageBand.averageFailureRate);
    }
  }
  return highest;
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
