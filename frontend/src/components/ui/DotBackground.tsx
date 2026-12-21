import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function DotBackground({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div className="absolute inset-0 [background-image:radial-gradient(#d4d4d4_1px,transparent_1px)] [background-size:20px_20px]" />
      <div className="pointer-events-none absolute inset-0 bg-neutral-50 [mask-image:radial-gradient(ellipse_at_top_left,transparent_10%,black_70%)]" />
      <div className="relative">{children}</div>
    </div>
  );
}
