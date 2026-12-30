import type { AgeFailureRate } from "@/lib/api/models";

export type RankedFault = {
  code: string;
  share: number;
  rank: number;
};

export function faultsAtAge(ages: AgeFailureRate[], index: number): RankedFault[] {
  const codes = [...new Set(ages.flatMap(({ faultGroups }) => faultGroups.map(({ code }) => code)))].sort();
  const shares = codes.map((code) => ({ code, share: shareOf(ages[index], code) }));
  const byShare = shares.toSorted((first, second) => second.share - first.share);
  return shares.map((fault) => ({ ...fault, rank: byShare.indexOf(fault) }));
}

export function highestFaultShare(ages: AgeFailureRate[]): number {
  return Math.max(0, ...ages.flatMap(({ faultGroups }) => faultGroups.map(({ share }) => share)));
}

function shareOf(age: AgeFailureRate, code: string): number {
  return age.faultGroups.find((faultGroup) => faultGroup.code === code)?.share ?? 0;
}
