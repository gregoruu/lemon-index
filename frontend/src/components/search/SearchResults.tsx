import type { ReactNode } from "react";
import { optionId, type SearchListState } from "@/hooks/useSearchList";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type SearchResultsProps<Result> = {
  search: SearchListState<Result>;
  resultKey: (result: Result) => string;
  renderOption: (result: Result) => ReactNode;
  onOptionClick?: (result: Result) => void;
  noMatchText?: string;
  className?: string;
};

export function SearchResults<Result>({
  search,
  resultKey,
  renderOption,
  onOptionClick,
  noMatchText,
  className,
}: SearchResultsProps<Result>) {
  const { listId, results, activeIndex, setActiveIndex, listShown, noMatchShown, typed } = search;
  return (
    <>
      {listShown && (
        <Panel className={className}>
          <ul id={listId} role="listbox" aria-label={strings.home.results}>
            {results.map((result, index) => (
              <li
                key={resultKey(result)}
                id={optionId(listId, index)}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => setActiveIndex(index)}
                onClick={() => onOptionClick?.(result)}
                className={cn("cursor-pointer rounded-xl", index === activeIndex && "bg-neutral-100")}
              >
                {renderOption(result)}
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <div role="status">
        {noMatchShown && (
          <Panel className={className}>
            <p className="px-4 py-3 text-ink-secondary">{noMatchText ?? strings.home.noMatch(typed)}</p>
          </Panel>
        )}
      </div>
    </>
  );
}

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "absolute inset-x-0 top-full z-30 mt-2 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-lg",
        className,
      )}
    >
      {children}
    </div>
  );
}
