import type { ReactNode } from "react";
import { ResultName } from "@/components/ResultName";
import { ResultSparkline } from "@/components/ResultSparkline";
import { SearchResults } from "@/components/SearchResults";
import type { ModelSearchState } from "@/hooks/useModelSearch";
import { highestRate, modelHref, type SearchModel } from "@/lib/modelSearch";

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
  const highest = highestRate(search.results);
  return (
    <SearchResults
      search={search}
      resultKey={modelHref}
      renderOption={(model) => renderOption(model, <OptionContent model={model} highest={highest} />)}
      onOptionClick={onOptionClick}
      className={className}
    />
  );
}

function OptionContent({ model, highest }: { model: SearchModel; highest: number }) {
  return (
    <>
      <ResultName make={model.make} name={model.model} />
      <ResultSparkline ageBands={model.ageBands} highest={highest} />
    </>
  );
}
