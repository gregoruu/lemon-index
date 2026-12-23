import type { ReactNode } from "react";
import type { FaultGroup, FaultSubgroup } from "@/lib/api/models";
import { formatPercent } from "@/lib/format";
import { strings } from "@/strings";

type ShareNumbersProps = {
  entry: FaultGroup | FaultSubgroup;
  className: string;
};

export function ShareNumbers({ entry, className }: ShareNumbersProps) {
  const share = formatPercent(entry.share);
  const averageShare = formatPercent(entry.averageShare);
  const versusAverage = strings.faultGroups.versus(averageShare);
  return (
    <div className={`tabular-nums ${className}`}>
      <span className="font-semibold">{share}</span>{" "}
      <AverageText>{versusAverage}</AverageText>
    </div>
  );
}

function AverageText({ children }: { children: ReactNode }) {
  return <span className="text-sm font-normal text-ink-secondary">{children}</span>;
}
