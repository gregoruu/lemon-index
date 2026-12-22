"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ModelSearchResults } from "@/components/ModelSearchResults";
import { SearchPlaceholder } from "@/components/SearchPlaceholder";
import { useModelSearch } from "@/hooks/useModelSearch";
import { formatCount } from "@/lib/format";
import { modelHref, modelName, type SearchModel } from "@/lib/modelSearch";
import { strings } from "@/strings";

export function ModelSearch({ models }: { models: SearchModel[] }) {
  const router = useRouter();
  const search = useModelSearch({ models, limit: 8, onPick: openModel });
  const { inputRef, inputProps, query, activeModel, pickActive } = search;
  const placeholderNames = models.slice(0, 8).map(modelName);
  const showPlaceholder = query.length === 0 && placeholderNames.length > 0;

  function openModel(model: SearchModel) {
    const href = modelHref(model);
    router.push(href);
  }

  return (
    <div className="relative w-full max-w-xl">
      <div className="relative h-14 overflow-hidden rounded-full bg-white shadow-[0_2px_3px_-1px_rgba(0,0,0,0.1),0_1px_0_0_rgba(25,28,33,0.02),0_0_0_1px_rgba(25,28,33,0.08)] transition focus-within:shadow-[0_0_0_2px_rgba(37,125,224,0.5)]">
        <input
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
          disabled={!activeModel}
          className="absolute top-1/2 right-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-900 text-white transition disabled:bg-neutral-200"
        >
          <ArrowIcon />
        </button>
      </div>
      <ModelSearchResults
        search={search}
        renderOption={(model, content) => (
          <Link
            href={modelHref(model)}
            prefetch={false}
            tabIndex={-1}
            className="flex items-center gap-4 px-4 py-2.5 no-underline"
          >
            {content}
            <span className="hidden w-44 text-right text-sm whitespace-nowrap text-ink-secondary tabular-nums sm:inline">
              {formatCount(model.inspectionResults)}
              {strings.home.inspectionResults}
            </span>
          </Link>
        )}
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
