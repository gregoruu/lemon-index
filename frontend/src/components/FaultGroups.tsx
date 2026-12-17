import type { ReactNode } from "react";
import type { FaultGroup, FaultSubgroup } from "@/lib/api/models";
import {
  barPosition,
  barScaleMaximum,
  confidenceIntervalTitle,
  faultGroupName,
  faultSubgroupName,
} from "@/lib/faultGroups";
import { formatPercent } from "@/lib/format";
import { strings } from "@/strings";

export function FaultGroups({ faultGroups }: { faultGroups: FaultGroup[] }) {
  const maximum = barScaleMaximum(faultGroups);
  return (
    <section className="space-y-4 pt-6">
      <h2 className="text-2xl font-semibold">{strings.faultGroups.heading}</h2>
      <BarLegend />
      <div className="divide-y divide-black/5">
        {faultGroups.map((faultGroup) => (
          <FaultGroupItem key={faultGroup.code} faultGroup={faultGroup} maximum={maximum} />
        ))}
      </div>
    </section>
  );
}

function FaultGroupItem({ faultGroup, maximum }: { faultGroup: FaultGroup; maximum: number }) {
  const name = faultGroupName(faultGroup.code);
  if (faultGroup.subgroups.length === 0) {
    return <GroupRow entry={faultGroup} name={name} maximum={maximum} />;
  }
  return (
    <details className="group">
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <GroupRow entry={faultGroup} name={name} maximum={maximum} opens />
      </summary>
      <div className="pb-3">
        {faultGroup.subgroups.map((subgroup) => (
          <SubgroupRow key={subgroup.code} entry={subgroup} maximum={maximum} />
        ))}
      </div>
    </details>
  );
}

type GroupRowProps = {
  entry: FaultGroup;
  name: string;
  maximum: number;
  opens?: boolean;
};

function GroupRow({ entry, name, maximum, opens = false }: GroupRowProps) {
  return (
    <ShareRow entry={entry} maximum={maximum} className="fault-group-row py-2">
      <div className="font-medium">
        <span className="fault-group-name">{name}</span>
        {opens && <Arrow />}
      </div>
    </ShareRow>
  );
}

function SubgroupRow({ entry, maximum }: { entry: FaultSubgroup; maximum: number }) {
  const name = faultSubgroupName(entry.code);
  return (
    <ShareRow entry={entry} maximum={maximum} className="fault-subgroup-row py-1 text-sm">
      <div className="pl-4">{name}</div>
    </ShareRow>
  );
}

function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="fault-group-arrow ml-1.5 inline-block text-xs transition-transform group-open:rotate-90"
    >
      ▸
    </span>
  );
}

type ShareRowProps = {
  entry: FaultGroup | FaultSubgroup;
  maximum: number;
  className: string;
  children: ReactNode;
};

function ShareRow({ entry, maximum, className, children }: ShareRowProps) {
  const title = confidenceIntervalTitle(entry);
  const share = formatPercent(entry.share);
  const averageShare = formatPercent(entry.averageShare);
  const versusAverage = strings.faultGroups.versus(averageShare);
  return (
    <div
      title={title}
      className={`grid grid-cols-[minmax(10rem,16rem)_1fr_8rem] items-center gap-4 ${className}`}
    >
      {children}
      <ShareBar entry={entry} maximum={maximum} />
      <div className="text-sm tabular-nums">
        <span className="font-semibold">{share}</span>{" "}
        <span className="text-ink-secondary">{versusAverage}</span>
      </div>
    </div>
  );
}

function ShareBar({ entry, maximum }: { entry: FaultGroup | FaultSubgroup; maximum: number }) {
  const shareWidth = barPosition(entry.share, maximum);
  const averageLeft = barPosition(entry.averageShare, maximum);
  return (
    <div aria-hidden="true" className="relative h-7">
      <span className="absolute inset-y-0 left-0 w-px bg-chart-axis" />
      <span
        className="absolute top-1/2 left-0 h-3 -translate-y-1/2 rounded-r bg-chart-model"
        style={{ width: shareWidth }}
      />
      <span
        className="absolute top-0 h-full w-0.5 -translate-x-1/2 bg-chart-average"
        style={{ left: averageLeft }}
      />
    </div>
  );
}

function BarLegend() {
  const texts = strings.faultGroups;
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-secondary">
      <span className="inline-flex items-center gap-2">
        <span aria-hidden="true" className="h-3 w-6 rounded-r bg-chart-model" />
        {texts.thisModel}
      </span>
      <span className="inline-flex items-center gap-2">
        <span aria-hidden="true" className="h-4 w-0.5 bg-chart-average" />
        {texts.averageCar}
      </span>
    </div>
  );
}
