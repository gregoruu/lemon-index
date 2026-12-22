import type { PointerEvent } from "react";
import { CarMark } from "@/components/compare/CarMark";
import { formatCount } from "@/lib/format";
import { modelName, type SearchModel } from "@/lib/modelSearch";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type ChosenCarProps = {
  slot: number;
  model: SearchModel;
  autoFocus: boolean;
  pinned: boolean;
  onTogglePin: () => void;
  onHover: (hovered: boolean) => void;
  onRemove: (byKeyboard: boolean) => void;
};

export function ChosenCar({
  slot,
  model,
  autoFocus,
  pinned,
  onTogglePin,
  onHover,
  onRemove,
}: ChosenCarProps) {
  const texts = strings.compare;
  const name = modelName(model);
  const results = formatCount(model.inspectionResults);

  function hover(event: PointerEvent, hovered: boolean) {
    if (event.pointerType === "mouse") {
      onHover(hovered);
    }
  }

  return (
    <div
      onPointerEnter={(event) => hover(event, true)}
      onPointerLeave={(event) => hover(event, false)}
      className={cn(
        "flex h-full items-center rounded-2xl border border-neutral-200 bg-white pr-2 transition",
        pinned && "border-neutral-400",
      )}
    >
      <button
        type="button"
        autoFocus={autoFocus}
        aria-pressed={pinned}
        onClick={onTogglePin}
        className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-chart-model"
      >
        <CarMark slot={slot} />
        <span className="min-w-0 leading-tight">
          <span className="block truncate font-semibold">{name}</span>
          <span className="block truncate text-xs text-ink-secondary tabular-nums">
            {texts.inspectionResults(results)}
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-label={texts.remove(name)}
        onClick={(event) => onRemove(event.detail === 0)}
        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition outline-none hover:bg-neutral-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-chart-model"
      >
        <CloseIcon />
      </button>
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
