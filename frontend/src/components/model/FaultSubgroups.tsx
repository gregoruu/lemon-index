"use client";

import { ShareBar } from "@/components/shared/ShareBar";
import { ShareNumbers } from "@/components/shared/ShareNumbers";
import { useFaultSubgroups } from "@/hooks/useFaultSubgroups";
import type { FaultSubgroup } from "@/lib/api/models";
import { faultSubgroupName } from "@/lib/model/faultGroups";
import { strings } from "@/strings";

type FaultSubgroupsProps = {
  groupCode: string;
  maximum: number;
};

export function FaultSubgroups({ groupCode, maximum }: FaultSubgroupsProps) {
  const { subgroups, failed, retry } = useFaultSubgroups(groupCode);
  if (failed) {
    return <LoadingFailed onRetry={retry} />;
  }
  if (!subgroups) {
    return <LoadingRows />;
  }
  if (subgroups.length === 0) {
    return null;
  }
  return (
    <div className="divide-y divide-black/5 border-t border-black/10">
      {subgroups.map((subgroup) => (
        <SubgroupRow key={subgroup.code} subgroup={subgroup} maximum={maximum} />
      ))}
    </div>
  );
}

function SubgroupRow({ subgroup, maximum }: { subgroup: FaultSubgroup; maximum: number }) {
  const name = faultSubgroupName(subgroup.code);
  return (
    <div className="fault-subgroup-row pt-3 pb-1">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span>{name}</span>
        <ShareNumbers entry={subgroup} className="whitespace-nowrap" />
      </div>
      <ShareBar share={subgroup.share} averageShare={subgroup.averageShare} maximum={maximum} />
    </div>
  );
}

function LoadingRows() {
  const rows = [0, 1, 2, 3, 4];
  return (
    <div role="status" className="border-t border-black/10">
      <span className="sr-only">{strings.faultGroups.loading}</span>
      {rows.map((row) => (
        <div key={row} className="pt-3 pb-1 motion-safe:animate-pulse">
          <div className="h-5 w-2/5 rounded bg-neutral-100" />
          <div className="my-2 h-4 rounded bg-neutral-100" />
        </div>
      ))}
    </div>
  );
}

function LoadingFailed({ onRetry }: { onRetry: () => void }) {
  const texts = strings.faultGroups;
  return (
    <div role="alert" className="flex items-center gap-4 border-t border-black/10 pt-4 text-sm">
      <span>{texts.loadingFailed}</span>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-full border border-neutral-200 px-4 py-2 font-medium hover:border-neutral-400"
      >
        {texts.tryAgain}
      </button>
    </div>
  );
}
