"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { FaultSubgroup } from "@/lib/api/models";

export type SubgroupLoader = (groupCode: string) => Promise<FaultSubgroup[]>;

export const SubgroupLoaderContext = createContext<SubgroupLoader>(() => Promise.resolve([]));

type FaultSubgroupsState = {
  subgroups?: FaultSubgroup[];
  failed: boolean;
};

export function useFaultSubgroups(groupCode: string) {
  const load = useContext(SubgroupLoaderContext);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FaultSubgroupsState>({ failed: false });

  useEffect(() => {
    let left = false;
    load(groupCode).then(
      (subgroups) => !left && setState({ subgroups, failed: false }),
      () => !left && setState({ failed: true }),
    );
    return () => {
      left = true;
    };
  }, [load, groupCode, attempt]);

  function retry() {
    setState({ failed: false });
    setAttempt(attempt + 1);
  }

  return { ...state, retry };
}

export function createSubgroupLoader(car: string): SubgroupLoader {
  const loaded = new Map<string, FaultSubgroup[]>();
  return async (groupCode) => {
    const known = loaded.get(groupCode);
    if (known) {
      return known;
    }
    const query = new URLSearchParams({ car, group: groupCode });
    const response = await fetch(`/fault-subgroups?${query}`);
    if (!response.ok) {
      throw new Error(`Reading fault subgroups failed with status ${response.status}`);
    }
    const subgroups: FaultSubgroup[] = await response.json();
    loaded.set(groupCode, subgroups);
    return subgroups;
  };
}
