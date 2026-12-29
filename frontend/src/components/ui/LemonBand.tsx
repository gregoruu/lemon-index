import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function LemonBand({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("lemon-band relative", className)}>{children}</div>;
}
