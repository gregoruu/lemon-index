"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import { cn } from "@/lib/utils";

export type ExpandableItem = {
  id: string;
  title: string;
  summary: ReactNode;
  detail: ReactNode;
};

type ExpandableCardListProps = {
  items: ExpandableItem[];
  closeLabel: string;
  className?: string;
};

export function ExpandableCardList({ items, closeLabel, className }: ExpandableCardListProps) {
  const { active, open, close, cardRef } = useActiveCard();
  const listId = useId();

  function openWithKeyboard(event: KeyboardEvent<HTMLLIElement>, item: ExpandableItem) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open(item, event.currentTarget);
    }
  }

  return (
    <>
      <ExpandedCard active={active} onClose={close} cardRef={cardRef} listId={listId} closeLabel={closeLabel} />
      <ul className={cn("w-full", className)}>
        {items.map((item) => (
          <motion.li
            key={item.id}
            layoutId={`card-${item.id}-${listId}`}
            role="button"
            tabIndex={0}
            aria-haspopup="dialog"
            onClick={(event) => open(item, event.currentTarget)}
            onKeyDown={(event) => openWithKeyboard(event, item)}
            className="cursor-pointer rounded-xl px-3 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-chart-model"
          >
            {item.summary}
          </motion.li>
        ))}
      </ul>
    </>
  );
}

function useActiveCard() {
  const [active, setActive] = useState<ExpandableItem | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((item: ExpandableItem, opener: HTMLElement) => {
    openerRef.current = opener;
    setActive(item);
  }, []);

  const close = useCallback(() => {
    setActive(null);
    openerRef.current?.focus();
    openerRef.current = null;
  }, []);

  useEffect(() => {
    if (!active) {
      return;
    }
    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        close();
      }
    }
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [active, close]);

  useOutsideClick(cardRef, close);

  return { active, open, close, cardRef };
}

type ExpandedCardProps = {
  active: ExpandableItem | null;
  onClose: () => void;
  cardRef: RefObject<HTMLDivElement | null>;
  listId: string;
  closeLabel: string;
};

function ExpandedCard({ active, onClose, cardRef, listId, closeLabel }: ExpandedCardProps) {
  const titleId = `${listId}-title`;
  return (
    <>
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-60 h-full w-full bg-black/20"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {active && (
          <div data-lenis-prevent className="fixed inset-0 z-100 grid place-items-center p-4">
            <motion.div
              ref={cardRef}
              layoutId={`card-${active.id}-${listId}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="expanded-card relative flex max-h-[90%] w-full max-w-160 flex-col overflow-auto rounded-3xl bg-white p-6"
            >
              <motion.button
                layout
                autoFocus
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.05 } }}
                className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 hover:bg-neutral-200"
                onClick={onClose}
                aria-label={closeLabel}
              >
                <CloseIcon />
              </motion.button>
              <h3 id={titleId} className="pr-10 text-lg font-semibold">
                {active.title}
              </h3>
              <motion.div
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pt-4"
              >
                {active.detail}
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-ink"
    >
      <path d="M18 6l-12 12" />
      <path d="M6 6l12 12" />
    </svg>
  );
}
