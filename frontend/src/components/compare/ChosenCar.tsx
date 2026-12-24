import Link from "next/link";
import type { PointerEvent } from "react";
import { CarMark } from "@/components/compare/CarMark";
import { GenerationSelect } from "@/components/compare/GenerationSelect";
import { carKey, carName, type CarChoice, type CompareModel } from "@/lib/compare/compare";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type ChosenCarProps = {
  slot: number;
  choice: CarChoice<CompareModel>;
  position: number;
  otherKeys: string[];
  autoFocus: boolean;
  loading: boolean;
  pinned: boolean;
  onTogglePin: () => void;
  onHover: (hovered: boolean) => void;
  onSwitch: (key: string) => void;
  onRemove: (byKeyboard: boolean) => void;
};

export function ChosenCar({
  slot,
  choice,
  position,
  otherKeys,
  autoFocus,
  loading,
  pinned,
  onTogglePin,
  onHover,
  onSwitch,
  onRemove,
}: ChosenCarProps) {
  const texts = strings.compare;
  const { model, generation } = choice;
  const name = carName({ ...model, generationCode: generation?.code });
  const href = `/models/${carKey(model, generation)}`;

  function hover(event: PointerEvent, hovered: boolean) {
    if (event.pointerType === "mouse") {
      onHover(hovered);
    }
  }

  return (
    <div
      aria-busy={loading}
      onPointerEnter={(event) => hover(event, true)}
      onPointerLeave={(event) => hover(event, false)}
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] content-center items-center rounded-2xl border border-neutral-200 bg-white py-1.5 pr-1.5 transition sm:h-full sm:py-0",
        pinned && "border-neutral-400",
      )}
    >
      <button
        type="button"
        autoFocus={autoFocus}
        aria-pressed={pinned}
        onClick={onTogglePin}
        className="flex h-full min-w-0 cursor-pointer items-center gap-3 rounded-2xl pl-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-chart-model"
      >
        <span className={cn(loading && "motion-safe:animate-pulse")}>
          <CarMark slot={slot} />
        </span>
        <span className="min-w-0 truncate leading-tight">
          <span className="text-ink-secondary sm:block sm:truncate sm:text-xs">{model.make}</span>{" "}
          <span className="font-semibold sm:block sm:truncate">
            {model.model}{" "}
            {generation && (
              <span className="font-normal text-ink-secondary">{generation.code}</span>
            )}
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-label={texts.remove(name)}
        onClick={(event) => onRemove(event.detail === 0)}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition outline-none hover:bg-neutral-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-chart-model"
      >
        <CloseIcon />
      </button>
      <div className="col-span-2 row-start-2 ml-9 flex items-center gap-1 text-sm">
        {model.generations.length > 0 && (
          <GenerationSelect
            choice={choice}
            position={position}
            otherKeys={otherKeys}
            onSwitch={onSwitch}
          />
        )}
        <Link
          href={href}
          className="rounded px-1 py-1 whitespace-nowrap decoration-neutral-400 underline-offset-4 hover:decoration-ink"
        >
          {texts.modelPage}{" "}
          <span className="sr-only">{texts.modelPageOf(name)}</span>
        </Link>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
