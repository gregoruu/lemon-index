"use client";

import type { MouseEvent } from "react";
import { glideTo } from "@/components/motion/pageScroll";
import { strings } from "@/strings";

export function ScrollHint({ href }: { href: string }) {
  function glideDown(event: MouseEvent<HTMLAnchorElement>) {
    const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!opensElsewhere && glideTo(href)) {
      event.preventDefault();
    }
  }

  return (
    <a
      href={href}
      onClick={glideDown}
      aria-label={strings.home.age.hint}
      className="sticky bottom-3 z-40 mx-auto -mt-26 mb-16 flex h-10 w-12 items-center justify-center rounded-lg text-lemon outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <svg
        viewBox="0 0 28 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        aria-hidden="true"
        className="scroll-hint-arrow h-10"
      >
        <path d="M14 0v34M3 23l11 12 11-12" />
      </svg>
    </a>
  );
}
