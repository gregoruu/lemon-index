import type { ReactNode } from "react";
import { type ExpandableItem, ExpandableCardList } from "@/components/ui/ExpandableCardList";
import { TooltipCard } from "@/components/ui/TooltipCard";
import type { FaultGroup, FaultSubgroup } from "@/lib/api/models";
import {
  barPosition,
  barScaleMaximum,
  confidenceIntervalText,
  faultGroupName,
  faultSubgroupName,
} from "@/lib/faultGroups";
import { formatCount, formatPercent } from "@/lib/format";
import { strings } from "@/strings";

export function FaultGroups({ faultGroups }: { faultGroups: FaultGroup[] }) {
  const maximum = barScaleMaximum(faultGroups);
  const items = faultGroups.map((faultGroup) => expandableItem(faultGroup, maximum));
  return (
    <section className="space-y-4 pt-6">
      <h2 className="text-2xl font-semibold">{strings.faultGroups.heading}</h2>
      <BarLegend />
      <ExpandableCardList
        items={items}
        closeLabel={strings.faultGroups.close}
        className="-mx-3 divide-y divide-black/5"
      />
    </section>
  );
}

function expandableItem(faultGroup: FaultGroup, maximum: number): ExpandableItem {
  const name = faultGroupName(faultGroup.code);
  const tooltip = <FaultGroupTooltip faultGroup={faultGroup} />;
  const summary = (
    <TooltipCard content={tooltip}>
      <GroupRow faultGroup={faultGroup} name={name} maximum={maximum} />
    </TooltipCard>
  );
  const detail = <FaultGroupDetail faultGroup={faultGroup} maximum={maximum} />;
  return { id: faultGroup.code, title: name, summary, detail };
}

export function FaultGroupTooltip({ faultGroup }: { faultGroup: FaultGroup }) {
  const texts = strings.faultGroups;
  const name = faultGroupName(faultGroup.code);
  const share = formatPercent(faultGroup.share);
  const averageShare = formatPercent(faultGroup.averageShare);
  const confidenceInterval = confidenceIntervalText(faultGroup);
  const vehiclesWithFault = formatCount(faultGroup.vehiclesWithFault);
  const vehicles = formatCount(faultGroup.vehicles);
  return (
    <div className="w-72 space-y-1">
      <div className="font-semibold text-ink">{name}</div>
      <div>
        <span className="font-semibold text-ink">{share}</span> {texts.ofTheseCars(averageShare)}
      </div>
      <div>{confidenceInterval}</div>
      <div>{texts.inspectionResults(vehiclesWithFault, vehicles)}</div>
    </div>
  );
}

export function FaultGroupDetail({ faultGroup, maximum }: { faultGroup: FaultGroup; maximum: number }) {
  return (
    <div className="space-y-4">
      <ShareNumbers entry={faultGroup} className="fault-group-share text-3xl" />
      <BarLegend />
      <ShareBar entry={faultGroup} maximum={maximum} />
      {faultGroup.subgroups.length > 0 && (
        <div className="divide-y divide-black/5 border-t border-black/10">
          {faultGroup.subgroups.map((subgroup) => (
            <SubgroupRow key={subgroup.code} subgroup={subgroup} maximum={maximum} />
          ))}
        </div>
      )}
    </div>
  );
}

function GroupRow({ faultGroup, name, maximum }: { faultGroup: FaultGroup; name: string; maximum: number }) {
  return (
    <div className="fault-group-row grid grid-cols-[minmax(10rem,16rem)_1fr_8rem] items-center gap-4 py-2">
      <div className="fault-group-name font-medium">{name}</div>
      <ShareBar entry={faultGroup} maximum={maximum} />
      <ShareNumbers entry={faultGroup} className="text-sm" />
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
      <ShareBar entry={subgroup} maximum={maximum} />
    </div>
  );
}

type ShareNumbersProps = {
  entry: FaultGroup | FaultSubgroup;
  className: string;
};

function ShareNumbers({ entry, className }: ShareNumbersProps) {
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
