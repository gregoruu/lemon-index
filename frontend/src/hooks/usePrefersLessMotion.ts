"use client";

import { useSyncExternalStore } from "react";

const lessMotion = "(prefers-reduced-motion: reduce)";

export function usePrefersLessMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersLessMotion, () => false);
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(lessMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function prefersLessMotion(): boolean {
  return window.matchMedia(lessMotion).matches;
}
