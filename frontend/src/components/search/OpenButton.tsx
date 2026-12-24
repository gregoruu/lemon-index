"use client";

import { AnimatePresence, motion } from "motion/react";
import { Spinner } from "@/components/shared/Spinner";
import { strings } from "@/strings";

type OpenButtonProps = {
  disabled: boolean;
  opening: boolean;
  onOpen: () => void;
};

export function OpenButton({ disabled, opening, onOpen }: OpenButtonProps) {
  return (
    <button
      type="button"
      aria-label={strings.home.open}
      aria-busy={opening}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onOpen}
      disabled={disabled}
      className="group absolute top-1/2 right-2 z-20 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-neutral-900 text-white transition duration-150 hover:bg-neutral-700 active:scale-85 active:bg-black disabled:cursor-default disabled:scale-100 disabled:bg-neutral-200"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {opening ? (
          <motion.span
            key="spinner"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.12, duration: 0.15 }}
          >
            <Spinner />
          </motion.span>
        ) : (
          <motion.span
            key="arrow"
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.2, ease: "easeIn" }}
          >
            <ArrowIcon />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="transition-transform group-enabled:group-hover:translate-x-0.5"
    >
      <path d="M5 12h14" />
      <path d="m13 18 6-6" />
      <path d="m13 6 6 6" />
    </svg>
  );
}
