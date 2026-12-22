import { useRouter } from "next/navigation";
import { useState } from "react";
import { chosenKeys, compareHref, slotsOf, type Car, type Slot } from "@/lib/compare";

export function useCarSlots(cars: Car[]) {
  const router = useRouter();
  const keysWithData = cars.map((car) => car.key);
  const [slots, setSlots] = useState(() => slotsOf(keysWithData));
  const [lastCars, setLastCars] = useState(cars);
  const [slotToFocus, setSlotToFocus] = useState<number>();

  if (cars !== lastCars) {
    setLastCars(cars);
    if (hrefOf(slots) !== compareHref(keysWithData)) {
      setSlots(slotsOf(keysWithData));
      setSlotToFocus(undefined);
    }
  }

  function change(nextSlots: Slot[], nextSlotToFocus: number | undefined) {
    setSlots(nextSlots);
    setSlotToFocus(nextSlotToFocus);
    router.push(hrefOf(nextSlots), { scroll: false });
  }

  function put(key: string, slot: number) {
    change(slots.with(slot, key), slot);
  }

  function clear(slot: number, keepFocus: boolean) {
    const nextSlotToFocus = keepFocus ? slot : undefined;
    change(slots.with(slot, null), nextSlotToFocus);
  }

  function choose(keys: string[]) {
    change(slotsOf(keys), 0);
  }

  return { slots, slotToFocus, put, clear, choose };
}

function hrefOf(slots: Slot[]): string {
  const keys = chosenKeys(slots);
  return compareHref(keys);
}
