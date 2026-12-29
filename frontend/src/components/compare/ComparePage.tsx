"use client";

import { useMemo, useState } from "react";
import { CarSlots } from "@/components/compare/CarSlots";
import { CompareChartCard } from "@/components/compare/CompareChartCard";
import { CompareFaults } from "@/components/compare/CompareFaults";
import { CompareTable } from "@/components/compare/CompareTable";
import { CopyLinkButton } from "@/components/compare/CopyLinkButton";
import { LemonBand } from "@/components/ui/LemonBand";
import { useCarSlots } from "@/hooks/useCarSlots";
import { useNarrowScreen } from "@/hooks/useNarrowScreen";
import {
  chosenKeys,
  compareHref,
  placeCars,
  type Car,
  type CompareModel,
  type PlacedCar,
  type Slot,
} from "@/lib/compare/compare";
import { strings } from "@/strings";

export function ComparePage({ models, cars }: { models: CompareModel[]; cars: Car[] }) {
  const { slots, previousCars, focusTarget, add, replace, clear, choose } = useCarSlots(cars);
  const narrow = useNarrowScreen();
  const [pinnedKey, setPinnedKey] = useState<string>();
  const [hoveredKey, setHoveredKey] = useState<string>();
  const placedCars = useMemo(
    () => placeCars(slots, previousCars, cars),
    [slots, previousCars, cars],
  );
  const highlightedSlot = slotToHighlight(slots, placedCars, hoveredKey ?? pinnedKey);
  const keys = chosenKeys(slots);
  const shownKeys = placedCars.map(({ car }) => car.key).join();
  const empty = keys.length === 0;

  function togglePin(slot: number) {
    const key = slots[slot] ?? undefined;
    setPinnedKey(key === pinnedKey ? undefined : key);
  }

  function switchGeneration(slot: number, key: string) {
    const oldKey = slots[slot];
    if (pinnedKey === oldKey) {
      setPinnedKey(key);
    }
    if (hoveredKey === oldKey) {
      setHoveredKey(key);
    }
    replace(slot, key);
  }

  return (
    <main className="space-y-4">
      <LemonBand className="pt-2 pb-1 [--band-below:9rem]">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h1 className="display text-[clamp(2rem,11vw,3rem)] sm:text-6xl">{strings.compare.title}</h1>
            <p className="mt-3 max-w-2xl text-lg text-ink-secondary">
              {strings.compare.description}
            </p>
          </div>
          <CopyLinkButton href={compareHref(keys)} disabled={empty} />
        </header>
      </LemonBand>
      <CarSlots
        slots={slots}
        placedCars={placedCars}
        models={models}
        focusTarget={focusTarget}
        pinnedKey={pinnedKey}
        onPin={setPinnedKey}
        onHover={setHoveredKey}
        onAdd={(key) => add(key, !narrow)}
        onSwitch={switchGeneration}
        onRemove={clear}
        onChooseExample={choose}
      />
      <CompareChartCard
        placedCars={placedCars}
        highlightedSlot={highlightedSlot}
        onPickLine={togglePin}
      />
      {placedCars.length > 0 && (
        <>
          <CompareFaults placedCars={placedCars} />
          <CompareTable key={shownKeys} placedCars={placedCars} />
        </>
      )}
    </main>
  );
}

function slotToHighlight(
  slots: Slot[],
  placedCars: PlacedCar[],
  key: string | undefined,
): number | undefined {
  if (placedCars.length < 2) {
    return undefined;
  }
  const highlighted = placedCars.find(({ slot }) => slots[slot] === key);
  return highlighted?.slot;
}
