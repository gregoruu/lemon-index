import type { ReactNode } from "react";
import { ResultSparkline } from "@/components/ResultSparkline";
import { optionId, type ModelSearchState } from "@/hooks/useModelSearch";
import { modelHref, type SearchModel } from "@/lib/modelSearch";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type ModelSearchResultsProps = {
  search: ModelSearchState;
  renderOption: (model: SearchModel, content: ReactNode) => ReactNode;
  onOptionClick?: (model: SearchModel) => void;
  className?: string;
};

export function ModelSearchResults({
  search,
  renderOption,
  onOptionClick,
  className,
}: ModelSearchResultsProps) {
  const { listId, results, activeIndex, setActiveIndex, listShown, noMatchShown, typed } = search;
  const highest = highestRate(results);
  return (
    <>
      {listShown && (
        <Panel className={className}>
          <ul id={listId} role="listbox" aria-label={strings.home.results}>
            {results.map((model, index) => (
              <li
                key={modelHref(model)}
                id={optionId(listId, index)}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => setActiveIndex(index)}
                onClick={() => onOptionClick?.(model)}
                className={cn("cursor-pointer rounded-xl", index === activeIndex && "bg-neutral-100")}
              >
                {renderOption(model, <OptionContent model={model} highest={highest} />)}
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <div role="status">
        {noMatchShown && (
          <Panel className={className}>
            <p className="px-4 py-3 text-ink-secondary">{strings.home.noMatch(typed)}</p>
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

function OptionContent({ model, highest }: { model: SearchModel; highest: number }) {
  return (
    <>
      <span className="min-w-0 flex-1 text-base text-ink">
        <span className="text-ink-secondary">{model.make}</span>{" "}
        <span className="font-medium">{model.model}</span>
      </span>
      <ResultSparkline ageBands={model.ageBands} highest={highest} />
    </>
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
