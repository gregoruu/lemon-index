import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  carInSlot,
  chosenKeys,
  compareHref,
  slotsOf,
  type Car,
  type Slot,
} from "@/lib/compare/compare";

export type FocusTarget = number | "search" | undefined;

export function useCarSlots(cars: Car[]) {
  const router = useRouter();
  const keysWithData = cars.map((car) => car.key);
  const loadedHref = compareHref(keysWithData);
  const [slots, setSlots] = useState(() => slotsOf(keysWithData));
  const [previousCars, setPreviousCars] = useState<(Car | undefined)[]>([]);
  const [lastCars, setLastCars] = useState(cars);
  const [requestedHref, setRequestedHref] = useState(loadedHref);
  const [waitingHref, setWaitingHref] = useState<string>();
  const [focusTarget, setFocusTarget] = useState<FocusTarget>();

  if (cars !== lastCars) {
    setLastCars(cars);
    setRequestedHref(loadedHref);
    const changedFromOutside = loadedHref !== requestedHref;
    const slotsOutdated = hrefOf(slots) !== loadedHref;
    if (slotsOutdated && (changedFromOutside || waitingHref === undefined)) {
      setWaitingHref(undefined);
      setSlots(slotsOf(keysWithData));
      setFocusTarget(undefined);
    }
  }

  useEffect(() => {
    if (waitingHref === undefined) {
      return;
    }
    const quickStepsPause = 300;
    const timer = setTimeout(() => {
      setWaitingHref(undefined);
      if (waitingHref !== requestedHref) {
        setRequestedHref(waitingHref);
        router.push(waitingHref, { scroll: false });
      }
    }, quickStepsPause);
    const cancel = () => setWaitingHref(undefined);
    window.addEventListener("popstate", cancel);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", cancel);
    };
  }, [waitingHref, requestedHref, router]);

  function changeSlots(nextSlots: Slot[], nextFocusTarget: FocusTarget) {
    const nextPreviousCars = nextSlots.map((nextKey, slot) =>
      nextKey === null ? undefined : carInSlot(slot, slots, previousCars, cars),
    );
    setPreviousCars(nextPreviousCars);
    setSlots(nextSlots);
    setFocusTarget(nextFocusTarget);
  }

  function change(nextSlots: Slot[], nextFocusTarget: FocusTarget) {
    const href = hrefOf(nextSlots);
    changeSlots(nextSlots, nextFocusTarget);
    setWaitingHref(undefined);
    setRequestedHref(href);
    router.push(href, { scroll: false });
  }

  function add(key: string, keepSearching: boolean) {
    const slot = slots.indexOf(null);
    const nextSlots = slots.with(slot, key);
    const searchStays = keepSearching && nextSlots.includes(null);
    change(nextSlots, searchStays ? "search" : slot);
  }

  function replace(slot: number, key: string) {
    const nextSlots = slots.with(slot, key);
    changeSlots(nextSlots, undefined);
    setWaitingHref(hrefOf(nextSlots));
  }

  function clear(slot: number, keepFocus: boolean) {
    const nextFocusTarget = keepFocus ? "search" : undefined;
    change(slots.with(slot, null), nextFocusTarget);
  }

  function choose(keys: string[]) {
    change(slotsOf(keys), 0);
  }

  return { slots, previousCars, focusTarget, add, replace, clear, choose };
}

function hrefOf(slots: Slot[]): string {
  const keys = chosenKeys(slots);
  return compareHref(keys);
}
