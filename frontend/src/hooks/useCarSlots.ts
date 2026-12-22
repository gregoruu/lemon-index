import { useRouter } from "next/navigation";
import { useState } from "react";
import { chosenKeys, compareHref, slotsOf, type Car, type Slot } from "@/lib/compare";

export type FocusTarget = number | "search" | undefined;

export function useCarSlots(cars: Car[]) {
  const router = useRouter();
  const keysWithData = cars.map((car) => car.key);
  const [slots, setSlots] = useState(() => slotsOf(keysWithData));
  const [previousSlots, setPreviousSlots] = useState(slots);
  const [lastCars, setLastCars] = useState(cars);
  const [focusTarget, setFocusTarget] = useState<FocusTarget>();

  if (cars !== lastCars) {
    setLastCars(cars);
    if (hrefOf(slots) !== compareHref(keysWithData)) {
      setSlots(slotsOf(keysWithData));
      setFocusTarget(undefined);
    }
  }

  function change(nextSlots: Slot[], nextFocusTarget: FocusTarget) {
    setPreviousSlots(slots);
    setSlots(nextSlots);
    setFocusTarget(nextFocusTarget);
    router.push(hrefOf(nextSlots), { scroll: false });
  }

  function add(key: string, keepSearching: boolean) {
    const slot = slots.indexOf(null);
    const nextSlots = slots.with(slot, key);
    const searchStays = keepSearching && nextSlots.includes(null);
    change(nextSlots, searchStays ? "search" : slot);
  }

  function replace(slot: number, key: string) {
    change(slots.with(slot, key), undefined);
  }

  function clear(slot: number, keepFocus: boolean) {
    const nextFocusTarget = keepFocus ? "search" : undefined;
    change(slots.with(slot, null), nextFocusTarget);
  }

  function choose(keys: string[]) {
    change(slotsOf(keys), 0);
  }

  return { slots, previousSlots, focusTarget, add, replace, clear, choose };
}

function hrefOf(slots: Slot[]): string {
  const keys = chosenKeys(slots);
  return compareHref(keys);
}
