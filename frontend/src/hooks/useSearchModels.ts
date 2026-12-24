"use client";

import { useRef, useState } from "react";
import type { SearchableModel } from "@/lib/search/homeSearch";

export type SearchModels = ReturnType<typeof useSearchModels>;

export function useSearchModels() {
  const [models, setModels] = useState<SearchableModel[]>();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  async function load() {
    if (started.current) {
      return;
    }
    started.current = true;
    setFailed(false);
    try {
      const response = await fetch("/search-models");
      if (!response.ok) {
        throw new Error(`Reading the search models failed with status ${response.status}`);
      }
      setModels(await response.json());
    } catch {
      started.current = false;
      setFailed(true);
    }
  }

  return { models, failed, load };
}
