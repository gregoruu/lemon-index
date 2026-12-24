"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { strings } from "@/strings";

type YearsShownButtonsProps = {
  hasMore: boolean;
  hasExtra: boolean;
  onShowMore: () => void;
  onShowLess: () => void;
};

export function YearsShownButtons({
  hasMore,
  hasExtra,
  onShowMore,
  onShowLess,
}: YearsShownButtonsProps) {
  const texts = strings.modelPage;
  const buttonsRef = useRef<HTMLDivElement>(null);

  function collapse() {
    flushSync(onShowLess);
    buttonsRef.current?.scrollIntoView({ block: "center" });
  }

  if (!hasMore && !hasExtra) {
    return null;
  }
  return (
    <div ref={buttonsRef} className="mt-3 flex flex-wrap gap-2">
      {hasMore && <RoundButton text={texts.showMoreYears} onClick={onShowMore} />}
      {hasExtra && <RoundButton text={texts.showLess} onClick={collapse} />}
    </div>
  );
}

function RoundButton({ text, onClick }: { text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-full border border-neutral-200 px-4 py-2 text-sm font-medium outline-none hover:border-neutral-400 focus-visible:ring-2 focus-visible:ring-chart-model"
    >
      {text}
    </button>
  );
}
