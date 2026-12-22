import { useRouter } from "next/navigation";
import { useState } from "react";
import { chosenKeys, compareHref, slotsOf, type Slot } from "@/lib/compare";

export function useCarSlots(keysInAddress: string[]) {
  const router = useRouter();
  const addressHref = compareHref(keysInAddress);
  const [slots, setSlots] = useState(() => slotsOf(keysInAddress));
  const [lastAddressHref, setLastAddressHref] = useState(addressHref);
  const [slotToFocus, setSlotToFocus] = useState<number>();

  if (addressHref !== lastAddressHref) {
    setLastAddressHref(addressHref);
    if (hrefOf(slots) !== addressHref) {
      setSlots(slotsOf(keysInAddress));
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
