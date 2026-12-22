import Link from "next/link";
import { RatioPlot } from "@/components/RatioPlot";
import { RatioScaleLabels } from "@/components/RatioScaleLabels";
import type { MakeModels } from "@/lib/api/models";
import { formatCount, formatPercent } from "@/lib/format";
import { type MakeModelRow, makeModelRows, type RatioScale, ratioScale } from "@/lib/makePage";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

const columns =
  "grid grid-cols-[1fr_auto] gap-x-4 px-4 sm:px-6 md:grid-cols-[10rem_minmax(0,1fr)_4.5rem_5.5rem_5.5rem] md:items-center md:gap-x-6";

export function MakeModelList({ makeModels }: { makeModels: MakeModels }) {
  const rows = makeModelRows(makeModels);
  const scale = ratioScale(makeModels.models);
  return (
    <section className="rounded-3xl border border-neutral-200 bg-white pb-3 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]">
      <ListHeader scale={scale} />
      <ol>
        {rows.map((row, index) => (
          <li key={row.href}>
            <ModelRow row={row} index={index} scale={scale} />
          </li>
        ))}
      </ol>
      <Legend />
    </section>
  );
}

function ListHeader({ scale }: { scale: RatioScale }) {
  const texts = strings.makePage;
  return (
    <div
      className={cn(
        columns,
        "sticky top-0 z-10 rounded-t-3xl border-b border-neutral-100 bg-white pt-4 pb-2 text-xs text-ink-secondary",
      )}
    >
      <span className="hidden self-end md:block">{texts.model}</span>
      <span className="col-span-2 pb-1 text-right md:hidden">
        <span className="font-medium text-ink">{texts.failed}</span> {texts.versusAverageCar}
      </span>
      <RatioScaleLabels scale={scale} className="col-span-2 md:col-span-1" />
      <span className="hidden self-end text-right md:block">{texts.failed}</span>
      <span className="hidden self-end text-right md:block">{texts.averageCar}</span>
      <span className="hidden self-end text-right md:block">{texts.results}</span>
    </div>
  );
}

type ModelRowProps = {
  row: MakeModelRow;
  index: number;
  scale: RatioScale;
};

function ModelRow({ row, index, scale }: ModelRowProps) {
  const failureRate = formatPercent(row.failureRate);
  const averageFailureRate = formatPercent(row.averageFailureRate);
  const versusAverage = strings.makePage.versus(averageFailureRate);
  const results = formatCount(row.inspectionResults);
  return (
    <Link
      href={row.href}
      className={cn(
        columns,
        "group py-2.5 no-underline transition-colors hover:bg-neutral-50 focus-visible:bg-neutral-50 md:py-0",
      )}
    >
      <span className="font-medium group-hover:underline">{row.model}</span>
      <span className="text-sm text-ink-secondary tabular-nums md:hidden">
        <span className="font-medium text-ink">{failureRate}</span> {versusAverage}
      </span>
      <RatioPlot
        overall={row.overall}
        index={index}
        scale={scale}
        className="col-span-2 mt-1 h-6 md:col-span-1 md:mt-0 md:h-11"
      />
      <span className="hidden text-right font-medium tabular-nums md:block">{failureRate}</span>
      <span className="hidden text-right text-ink-secondary tabular-nums md:block">{averageFailureRate}</span>
      <span className="hidden text-right text-ink-secondary tabular-nums md:block">{results}</span>
    </Link>
  );
}

function Legend() {
  return (
    <p className="flex items-center gap-2 px-4 pt-3 text-xs text-ink-secondary sm:px-6">
      <span aria-hidden="true" className="relative h-3 w-8 shrink-0">
        <span className="absolute inset-x-0 top-1 h-1 rounded-full bg-chart-model/25" />
        <span className="absolute top-0 left-2.5 size-3 rounded-full border-2 border-white bg-chart-model" />
      </span>
      {strings.makePage.legend}
    </p>
  );
}
