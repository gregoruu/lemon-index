"use client";

import { useEffect } from "react";
import { useActiveTooltipLabel } from "recharts";

type ActiveAgeBandListenerProps = {
  onChange: (ageBand: string | undefined) => void;
};

export function ActiveAgeBandListener({ onChange }: ActiveAgeBandListenerProps) {
  const activeLabel = useActiveTooltipLabel();
  const activeAgeBand = activeLabel?.toString();
  useEffect(() => {
    onChange(activeAgeBand);
  }, [activeAgeBand, onChange]);
  return null;
}
