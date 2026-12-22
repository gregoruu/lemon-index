import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ElevatedCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]",
        className,
      )}
    >
      {children}
    </section>
  );
}
