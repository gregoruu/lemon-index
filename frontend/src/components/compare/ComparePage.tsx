"use client";

import { useMemo, useState } from "react";
import { CarSlots } from "@/components/compare/CarSlots";
import { CompareChartCard } from "@/components/compare/CompareChartCard";
import { CompareFaults } from "@/components/compare/CompareFaults";
import { CompareTable } from "@/components/compare/CompareTable";
import { CopyLinkButton } from "@/components/compare/CopyLinkButton";
import { DotBackground } from "@/components/ui/DotBackground";
import { useCarSlots } from "@/hooks/useCarSlots";
import { useNarrowScreen } from "@/hooks/useNarrowScreen";
import {
  chosenKeys,
  compareHref,
  placeCars,
  type Car,
  type CompareModel,
  type PlacedCar,
} from "@/lib/compare";
import { strings } from "@/strings";

export function ComparePage({ models, cars }: { models: CompareModel[]; cars: Car[] }) {
  const { slots, focusTarget, add, clear, choose } = useCarSlots(cars);
  const narrow = useNarrowScreen();
  const [pinnedKey, setPinnedKey] = useState<string>();
  const [hoveredKey, setHoveredKey] = useState<string>();
  const placedCars = useMemo(() => placeCars(slots, cars), [slots, cars]);
  const highlightedSlot = slotToHighlight(placedCars, hoveredKey ?? pinnedKey);
  const keys = chosenKeys(slots);
  const empty = keys.length === 0;

  function togglePin(key: string) {
    setPinnedKey(key === pinnedKey ? undefined : key);
  }

  return (
    <main className="space-y-4">
      <DotBackground className="-mx-4 px-4 pt-2 pb-1">
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">{strings.compare.title}</h1>
            <p className="mt-2 max-w-2xl text-lg text-ink-secondary">
              {strings.compare.description}
            </p>
          </div>
          <CopyLinkButton href={compareHref(keys)} disabled={empty} />
        </header>
      </DotBackground>
      <CarSlots
        slots={slots}
        models={models}
        focusTarget={focusTarget}
        pinnedKey={pinnedKey}
        onPin={setPinnedKey}
        onHover={setHoveredKey}
        onAdd={(key) => add(key, !narrow)}
        onRemove={clear}
        onChooseExample={choose}
      />
      <CompareChartCard
        models={models}
        placedCars={placedCars}
        highlightedSlot={highlightedSlot}
        onPickLine={togglePin}
      />
      {placedCars.length > 0 && (
        <>
          <CompareTable placedCars={placedCars} />
          <CompareFaults placedCars={placedCars} />
        </>
      )}
    </main>
  );
}

function slotToHighlight(placedCars: PlacedCar[], key: string | undefined): number | undefined {
  if (placedCars.length < 2) {
    return undefined;
  }
  const highlighted = placedCars.find(({ car }) => car.key === key);
  return highlighted?.slot;
}
