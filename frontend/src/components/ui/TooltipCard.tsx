"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { type Point, tooltipPosition } from "@/lib/tooltipPosition";
import { cn } from "@/lib/utils";

type TooltipCardProps = {
  content: ReactNode;
  children: ReactNode;
  className?: string;
};

export function TooltipCard({ content, children, className }: TooltipCardProps) {
  const [pointer, setPointer] = useState<Point | null>(null);
  const [position, setPosition] = useState<Point | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const isInBrowser = useIsInBrowser();

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (!pointer || !tooltip) {
      return;
    }
    const box = tooltip.getBoundingClientRect();
    const tooltipSize = { width: box.width, height: box.height };
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const placed = tooltipPosition(pointer, tooltipSize, viewport);
    setPosition(placed);
  }, [pointer, content]);

  function follow(event: MouseEvent<HTMLDivElement>) {
    setPointer({ x: event.clientX, y: event.clientY });
  }

  function hide() {
    setPointer(null);
    setPosition(null);
  }

  const tooltip = (
    <AnimatePresence>
      {pointer && (
        <motion.div
          ref={tooltipRef}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: position ? 1 : 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.12 }}
          className="tooltip-card pointer-events-none fixed z-50 w-max max-w-[min(22rem,calc(100vw-16px))] rounded-md bg-white p-4 text-sm text-ink-secondary shadow-sm ring-1 shadow-black/5 ring-black/5"
          style={{ left: position?.x ?? 0, top: position?.y ?? 0 }}
        >
          {content}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className={cn("relative", className)} onMouseEnter={follow} onMouseMove={follow} onMouseLeave={hide}>
      {children}
      {isInBrowser && createPortal(tooltip, document.body)}
    </div>
  );
}

function useIsInBrowser() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

function subscribeToNothing() {
  return () => {};
}
