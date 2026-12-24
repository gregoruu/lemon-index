"use client";

import { useEffect } from "react";
import { useActiveTooltipLabel } from "recharts";

type ActiveYearListenerProps = {
  onChange: (year: string | undefined) => void;
};

export function ActiveYearListener({ onChange }: ActiveYearListenerProps) {
  const activeLabel = useActiveTooltipLabel();
  const activeYear = activeLabel?.toString();
  useEffect(() => {
    onChange(activeYear);
  }, [activeYear, onChange]);
  return null;
}
