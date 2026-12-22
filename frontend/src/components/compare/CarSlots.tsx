import { CarSearch } from "@/components/compare/CarSearch";
import { ChosenCar } from "@/components/compare/ChosenCar";
import { carKey, type CompareModel, type Slot } from "@/lib/compare";

type CarSlotsProps = {
  slots: Slot[];
  models: CompareModel[];
  slotToFocus: number | undefined;
  pinnedKey: string | undefined;
  onPin: (key: string | undefined) => void;
  onHover: (key: string | undefined) => void;
  onAdd: (key: string, slot: number) => void;
  onRemove: (slot: number, byKeyboard: boolean) => void;
};

export function CarSlots({
  slots,
  models,
  slotToFocus,
  pinnedKey,
  onPin,
  onHover,
  onAdd,
  onRemove,
}: CarSlotsProps) {
  const freeModels = models.filter((model) => !slots.includes(carKey(model)));

  function remove(slot: number, byKeyboard: boolean) {
    onHover(undefined);
    if (slots[slot] === pinnedKey) {
      onPin(undefined);
    }
    onRemove(slot, byKeyboard);
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
      {slots.map((key, slot) => {
        const model = models.find((candidate) => carKey(candidate) === key);
        const pinned = key !== null && key === pinnedKey;
        const autoFocus = slot === slotToFocus;
        return (
          <div key={slot} className="h-14 min-w-0 sm:h-16">
            {model ? (
              <ChosenCar
                slot={slot}
                model={model}
                autoFocus={autoFocus}
                pinned={pinned}
                onTogglePin={() => onPin(pinned ? undefined : carKey(model))}
                onHover={(hovered) => onHover(hovered ? carKey(model) : undefined)}
                onRemove={(byKeyboard) => remove(slot, byKeyboard)}
              />
            ) : (
              <CarSearch
                models={freeModels}
                autoFocus={autoFocus}
                onPick={(picked) => onAdd(carKey(picked), slot)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
