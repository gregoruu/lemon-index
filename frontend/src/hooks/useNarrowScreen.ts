import { useSyncExternalStore } from "react";

export function useNarrowScreen(): boolean {
  return useSyncExternalStore(subscribe, isNarrow, () => false);
}

function subscribe(onChange: () => void) {
  const query = narrowScreenQuery();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function isNarrow(): boolean {
  return narrowScreenQuery().matches;
}

function narrowScreenQuery(): MediaQueryList {
  return window.matchMedia("(max-width: 639px)");
}
