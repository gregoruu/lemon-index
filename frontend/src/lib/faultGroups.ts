import type { FaultGroup, FaultSubgroup } from "@/lib/api/models";
import { formatPercent } from "@/lib/format";
import { strings } from "@/strings";

type Shares = Pick<FaultGroup, "share" | "averageShare">;

export function barScaleMaximum(faultGroups: Shares[]): number {
  const room = 1.05;
  let highest = 0;
  for (const faultGroup of faultGroups) {
    highest = Math.max(highest, faultGroup.share, faultGroup.averageShare);
  }
  return highest * room;
}

export function barPosition(value: number, maximum: number): string {
  if (maximum === 0) {
    return "0%";
  }
  const fraction = Math.min(value / maximum, 1);
  return `${fraction * 100}%`;
}

export function faultGroupName(code: string): string {
  return nameOrCode(strings.faultGroups.groupNames, code);
}

export function faultSubgroupName(code: string): string {
  return nameOrCode(strings.faultGroups.subgroupNames, code);
}

export function confidenceIntervalText(entry: FaultGroup | FaultSubgroup): string {
  const lower = formatPercent(entry.lower);
  const upper = formatPercent(entry.upper);
  return strings.faultGroups.confidenceInterval(lower, upper);
}

function nameOrCode(names: Record<string, string>, code: string): string {
  if (Object.hasOwn(names, code)) {
    return names[code];
  }
  return code;
}
