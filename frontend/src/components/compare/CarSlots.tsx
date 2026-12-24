import { CarSearch } from "@/components/compare/CarSearch";
import { ChosenCar } from "@/components/compare/ChosenCar";
import { ExampleComparisons } from "@/components/compare/ExampleComparisons";
import type { FocusTarget } from "@/hooks/useCarSlots";
import { chosenKeys, findChoice, maxCars, type CompareModel, type PlacedCar, type Slot } from "@/lib/compare/compare";
import { cn } from "@/lib/utils";

type CarSlotsProps = {
  slots: Slot[];
  placedCars: PlacedCar[];
  models: CompareModel[];
  focusTarget: FocusTarget;
  pinnedKey: string | undefined;
  onPin: (key: string | undefined) => void;
  onHover: (key: string | undefined) => void;
  onAdd: (key: string) => void;
  onSwitch: (slot: number, key: string) => void;
  onRemove: (slot: number, byKeyboard: boolean) => void;
  onChooseExample: (keys: string[]) => void;
};

export function CarSlots({
  slots,
  placedCars,
  models,
  focusTarget,
  pinnedKey,
  onPin,
  onHover,
  onAdd,
  onSwitch,
  onRemove,
  onChooseExample,
}: CarSlotsProps) {
  const keys = chosenKeys(slots);
  const empty = keys.length === 0;

  function remove(slot: number, byKeyboard: boolean) {
    onHover(undefined);
    if (slots[slot] === pinnedKey) {
      onPin(undefined);
    }
    onRemove(slot, byKeyboard);
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:auto-rows-[5.25rem] sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
      {slots.map((key, slot) => {
        const choice = key === null ? undefined : findChoice(key, models);
        if (key === null || !choice) {
          return null;
        }
        const pinned = key === pinnedKey;
        const loading = !placedCars.some((placedCar) => placedCar.slot === slot);
        const otherKeys = keys.filter((otherKey) => otherKey !== key);
        return (
          <ChosenCar
            key={slot}
            slot={slot}
            choice={choice}
            position={keys.indexOf(key) + 1}
            otherKeys={otherKeys}
            autoFocus={slot === focusTarget}
            loading={loading}
            pinned={pinned}
            onTogglePin={() => onPin(pinned ? undefined : key)}
            onHover={(hovered) => onHover(hovered ? key : undefined)}
            onSwitch={(nextKey) => onSwitch(slot, nextKey)}
            onRemove={(byKeyboard) => remove(slot, byKeyboard)}
          />
        );
      })}
      {keys.length < maxCars && (
        <div className={cn("h-14 sm:h-full", empty && "xl:col-span-2")}>
          <CarSearch
            key={keys.length}
            models={models}
            chosenKeys={keys}
            autoFocus={focusTarget === "search"}
            onPick={onAdd}
            resultsClassName={cn(
              "sm:w-80",
              keys.length % 2 === 1 && "sm:max-md:left-auto",
              keys.length % 3 === 2 && "md:max-xl:left-auto",
              keys.length >= 3 && "xl:left-auto",
            )}
          />
        </div>
      )}
      {empty && <ExampleComparisons models={models} onChoose={onChooseExample} />}
    </div>
  );
}
