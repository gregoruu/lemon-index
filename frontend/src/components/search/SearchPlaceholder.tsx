"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

export function SearchPlaceholder({ names }: { names: string[] }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    function showNext() {
      setIndex((current) => (current + 1) % names.length);
    }
    const timer = setInterval(showNext, 3000);
    return () => clearInterval(timer);
  }, [names.length]);

  const name = names[index];
  const offset = reducedMotion ? 0 : 5;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center">
      <AnimatePresence mode="wait">
        <motion.p
          key={name}
          initial={{ y: offset, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -3 * offset, opacity: 0 }}
          transition={{ duration: 0.3, ease: "linear" }}
          className="truncate pl-6 text-lg text-neutral-500"
        >
          {name}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
