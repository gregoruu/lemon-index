"use client";

import { useEffect, useRef, useState } from "react";
import type { BodyShape } from "@/lib/car/bodyShape";
import { faultGroupName } from "@/lib/model/faultGroups";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type CarModelProps = {
  shape: BodyShape;
  groupCode?: string;
  className?: string;
};

export function CarModel({ shape, groupCode, className }: CarModelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let left = false;
    let removeCar = () => {};

    async function loadCar() {
      const isShown = containerRef.current && getComputedStyle(containerRef.current).display !== "none";
      if (!isShown) {
        return;
      }
      const { showCar } = await import("@/lib/car/carView");
      const container = containerRef.current;
      if (left || !container) {
        return;
      }
      const highlightColor = getComputedStyle(container).color;
      const turns = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      removeCar = showCar({ container, shape, groupCode, highlightColor, turns });
    }

    loadCar().catch(() => !left && setFailed(true));
    return () => {
      left = true;
      removeCar();
    };
  }, [shape, groupCode]);

  if (failed) {
    return null;
  }
  const label = groupCode ? strings.faultGroups.carLabel(faultGroupName(groupCode)) : undefined;
  return (
    <div
      ref={containerRef}
      role={label && "img"}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "car-model h-56 cursor-grab overflow-hidden text-lemon active:cursor-grabbing sm:h-64",
        className,
      )}
    />
  );
}
