import { useEffect, useId, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { searchModels, type SearchModel } from "@/lib/modelSearch";

type ModelSearchOptions = {
  models: SearchModel[];
  limit: number;
  onPick: (model: SearchModel) => void;
};

export type ModelSearchState = ReturnType<typeof useModelSearch>;

export function useModelSearch({ models, limit, onPick }: ModelSearchOptions) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const results = searchModels(models, query, limit);
  const typed = query.trim();
  const resultsShown = open && typed.length > 0;
  const listShown = resultsShown && results.length > 0;
  const noMatchShown = resultsShown && results.length === 0;
  const activeModel = results[activeIndex];

  useEffect(() => {
    const typedBeforeHydration = inputRef.current?.value ?? "";
    if (typedBeforeHydration.length > 0) {
      setQuery(typedBeforeHydration);
      setOpen(true);
    }
  }, []);

  function change(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setActiveIndex(0);
    setOpen(true);
  }

  function pickActive() {
    if (activeModel) {
      onPick(activeModel);
    }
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
      pickActive();
    }
    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  const inputProps = {
    value: query,
    onChange: change,
    onKeyDown,
    onFocus: () => setOpen(true),
    onBlur: () => setOpen(false),
    role: "combobox",
    "aria-autocomplete": "list",
    "aria-expanded": listShown,
    "aria-controls": listShown ? listId : undefined,
    "aria-activedescendant": listShown ? optionId(listId, activeIndex) : undefined,
    autoComplete: "off",
    spellCheck: false,
  } as const;

  return {
    listId,
    inputRef,
    inputProps,
    query,
    typed,
    results,
    activeIndex,
    setActiveIndex,
    activeModel,
    pickActive,
    listShown,
    noMatchShown,
  };
}

export function optionId(listId: string, index: number): string {
  return `${listId}-${index}`;
}
