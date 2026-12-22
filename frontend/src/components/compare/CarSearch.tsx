"use client";

import { ModelSearchResults } from "@/components/ModelSearchResults";
import { useModelSearch } from "@/hooks/useModelSearch";
import type { SearchModel } from "@/lib/modelSearch";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type CarSearchProps = {
  models: SearchModel[];
  onPick: (model: SearchModel) => void;
  autoFocus: boolean;
  resultsClassName: string;
};

export function CarSearch({ models, onPick, autoFocus, resultsClassName }: CarSearchProps) {
  const search = useModelSearch({ models, limit: 7, onPick });
  const { inputRef, inputProps } = search;
  return (
    <div className="relative h-full rounded-2xl border border-dashed border-neutral-300 bg-white/60 transition focus-within:border-solid focus-within:border-chart-model focus-within:bg-white">
      <SearchIcon />
      <input
        ref={inputRef}
        {...inputProps}
        autoFocus={autoFocus}
        aria-label={strings.compare.addCar}
        placeholder={strings.compare.addCar}
        className="h-full w-full rounded-2xl bg-transparent pr-4 pl-12 text-base outline-none placeholder:text-neutral-500"
      />
      <ModelSearchResults
        search={search}
        onOptionClick={onPick}
        className={cn("z-40", resultsClassName)}
        renderOption={(model, content) => (
          <span className="flex items-center gap-3 px-3 py-2">{content}</span>
        )}
      />
    </div>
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
