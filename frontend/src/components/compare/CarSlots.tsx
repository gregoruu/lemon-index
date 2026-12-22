import { CarSearch } from "@/components/compare/CarSearch";
import { ChosenCar } from "@/components/compare/ChosenCar";
import { ExampleComparisons } from "@/components/compare/ExampleComparisons";
import type { FocusTarget } from "@/hooks/useCarSlots";
import { carKey, chosenKeys, maxCars, type CompareModel, type Slot } from "@/lib/compare";
import { cn } from "@/lib/utils";

type CarSlotsProps = {
  slots: Slot[];
  models: CompareModel[];
  focusTarget: FocusTarget;
  pinnedKey: string | undefined;
  onPin: (key: string | undefined) => void;
  onHover: (key: string | undefined) => void;
  onAdd: (key: string) => void;
  onRemove: (slot: number, byKeyboard: boolean) => void;
  onChooseExample: (keys: string[]) => void;
};

export function CarSlots({
  slots,
  models,
  focusTarget,
  pinnedKey,
  onPin,
  onHover,
  onAdd,
  onRemove,
  onChooseExample,
}: CarSlotsProps) {
  const keys = chosenKeys(slots);
  const empty = keys.length === 0;
  const freeModels = models.filter((model) => !keys.includes(carKey(model)));

  function remove(slot: number, byKeyboard: boolean) {
    onHover(undefined);
    if (slots[slot] === pinnedKey) {
      onPin(undefined);
    }
    onRemove(slot, byKeyboard);
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:auto-rows-[5.25rem] sm:grid-cols-3 lg:grid-cols-5">
      {slots.map((key, slot) => {
        const model = models.find((candidate) => carKey(candidate) === key);
        if (!model) {
          return null;
        }
        const pinned = key === pinnedKey;
        return (
          <ChosenCar
            key={key}
            slot={slot}
            model={model}
            autoFocus={slot === focusTarget}
            pinned={pinned}
            onTogglePin={() => onPin(pinned ? undefined : carKey(model))}
            onHover={(hovered) => onHover(hovered ? carKey(model) : undefined)}
            onRemove={(byKeyboard) => remove(slot, byKeyboard)}
          />
        );
      })}
      {keys.length < maxCars && (
        <div className={cn("h-14 sm:h-full", empty && "lg:col-span-2")}>
          <CarSearch
            key={keys.join()}
            models={freeModels}
            autoFocus={focusTarget === "search"}
            onPick={(picked) => onAdd(carKey(picked))}
            resultsClassName={cn(
              "sm:w-80",
              keys.length % 3 === 2 && "sm:max-lg:left-auto",
              keys.length >= 3 && "lg:left-auto",
            )}
          />
        </div>
      )}
      {empty && <ExampleComparisons models={models} onChoose={onChooseExample} />}
    </div>
  );
}
