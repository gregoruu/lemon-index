import { useSearchList, type SearchListState } from "@/hooks/useSearchList";
import { searchModels, type SearchModel } from "@/lib/modelSearch";

type ModelSearchOptions = {
  models: SearchModel[];
  limit: number;
  onPick: (model: SearchModel) => void;
};

export type ModelSearchState = SearchListState<SearchModel>;

export function useModelSearch({ models, limit, onPick }: ModelSearchOptions): ModelSearchState {
  return useSearchList({ find: (query) => searchModels(models, query, limit), onPick });
}
