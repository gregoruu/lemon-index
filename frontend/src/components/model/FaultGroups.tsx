"use client";

import { useState } from "react";
import { FaultSubgroups } from "@/components/model/FaultSubgroups";
import { ShareBar } from "@/components/shared/ShareBar";
import { ShareNumbers } from "@/components/shared/ShareNumbers";
import { type ExpandableItem, ExpandableCardList } from "@/components/ui/ExpandableCardList";
import { TooltipCard } from "@/components/ui/TooltipCard";
import { createSubgroupLoader, SubgroupLoaderContext } from "@/hooks/useFaultSubgroups";
import type { FaultGroup } from "@/lib/api/models";
import {
  barScaleMaximum,
  confidenceIntervalText,
  faultGroupName,
} from "@/lib/model/faultGroups";
import { formatCount, formatPercent } from "@/lib/format";
import { strings } from "@/strings";

type FaultGroupsProps = {
  faultGroups: FaultGroup[];
  car: string;
};

export function FaultGroups({ faultGroups, car }: FaultGroupsProps) {
  const [loadSubgroups] = useState(() => createSubgroupLoader(car));
  const maximum = barScaleMaximum(faultGroups);
  const items = faultGroups.map((faultGroup) => expandableItem(faultGroup, maximum));
  return (
    <section className="space-y-4 pt-6">
      <h2 className="text-2xl font-semibold">{strings.faultGroups.heading}</h2>
      <BarLegend />
      <SubgroupLoaderContext value={loadSubgroups}>
        <ExpandableCardList
          items={items}
          closeLabel={strings.faultGroups.close}
          className="-mx-3 divide-y divide-black/5"
        />
      </SubgroupLoaderContext>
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
      <ShareBar share={faultGroup.share} averageShare={faultGroup.averageShare} maximum={maximum} />
      {faultGroup.vehiclesWithFault > 0 && (
        <FaultSubgroups groupCode={faultGroup.code} maximum={maximum} />
      )}
    </div>
  );
}

function GroupRow({ faultGroup, name, maximum }: { faultGroup: FaultGroup; name: string; maximum: number }) {
  return (
    <div className="fault-group-row grid grid-cols-[1fr_auto] items-center gap-x-4 py-2 sm:grid-cols-[minmax(10rem,16rem)_1fr_8rem]">
      <div className="fault-group-name font-medium">{name}</div>
      <ShareBar
        share={faultGroup.share}
        averageShare={faultGroup.averageShare}
        maximum={maximum}
        className="max-sm:order-last max-sm:col-span-2"
      />
      <ShareNumbers entry={faultGroup} className="text-sm" />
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
