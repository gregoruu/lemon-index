import Link from "next/link";
import type { PointerEvent } from "react";
import { CarMark } from "@/components/compare/CarMark";
import { modelHref, modelName, type SearchModel } from "@/lib/modelSearch";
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
        "grid h-14 min-w-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center rounded-2xl border border-neutral-200 bg-white pr-1.5 transition sm:h-full sm:grid-cols-[minmax(0,1fr)_auto] sm:content-center",
        pinned && "border-neutral-400",
      )}
    >
      <button
        type="button"
        autoFocus={autoFocus}
        aria-pressed={pinned}
        onClick={onTogglePin}
        className="flex h-full min-w-0 cursor-pointer items-center gap-3 rounded-2xl pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-chart-model sm:pl-3"
      >
        <CarMark slot={slot} />
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-xs text-ink-secondary">{model.make}</span>{" "}
          <span className="block truncate font-semibold">{model.model}</span>
        </span>
      </button>
      <Link
        href={modelHref(model)}
        className="rounded px-2 py-1 text-sm decoration-neutral-400 underline-offset-4 hover:decoration-ink sm:col-start-1 sm:row-start-2 sm:ml-8 sm:justify-self-start"
      >
        {texts.modelPage}{" "}
        <span className="sr-only">{texts.modelPageOf(name)}</span>
      </Link>
      <button
        type="button"
        aria-label={texts.remove(name)}
        onClick={(event) => onRemove(event.detail === 0)}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition outline-none hover:bg-neutral-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-chart-model sm:col-start-2 sm:row-start-1"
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
