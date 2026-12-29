"use client";

import { useEffect, useRef, useState } from "react";
import type { BodyShape } from "@/lib/car/bodyShape";
import { faultGroupName } from "@/lib/model/faultGroups";
import { strings } from "@/strings";

type CarModelProps = {
  shape: BodyShape;
  groupCode: string;
};

export function CarModel({ shape, groupCode }: CarModelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let left = false;
    let removeCar = () => {};

    async function loadCar() {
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
  const label = strings.faultGroups.carLabel(faultGroupName(groupCode));
  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      className="car-model h-56 cursor-grab overflow-hidden text-chart-model active:cursor-grabbing sm:h-64"
    />
  );
}
