import type { ReactNode } from "react";
import type { RegistrationYearFailureRate } from "@/lib/api/models";
import { intervalText } from "@/lib/model/failureRateChart";
import { formatCount, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type FailureRateSummaryProps = {
  modelName: string;
  generationCode: string | undefined;
  total: RegistrationYearFailureRate;
};

export function FailureRateSummary({
  modelName,
  generationCode,
  total,
}: FailureRateSummaryProps) {
  const texts = strings.registrationYears;
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 text-sm whitespace-nowrap tabular-nums sm:flex sm:gap-x-6 md:gap-x-10">
      <SummaryItem
        label={modelName}
        labelEnd={generationCode}
        value={formatPercent(total.failureRate)}
        strong
      >
        <LineKey className="bg-chart-model" />
      </SummaryItem>
      <SummaryItem
        label={texts.averageCarOfTheseYears}
        narrowLabel={texts.averageCarNarrow}
        value={formatPercent(total.averageFailureRate)}
        strong
      >
        <LineKey className="bg-chart-average" />
      </SummaryItem>
      <SummaryItem label={texts.interval} value={intervalText(total)} className="min-w-max">
        <span aria-hidden="true" className="mr-2 h-3 w-4 shrink-0 rounded-sm bg-chart-band" />
      </SummaryItem>
      <SummaryItem
        label={strings.modelPage.inspectionResults}
        value={formatCount(total.vehicles)}
        className="max-[359px]:pl-6"
      />
    </dl>
  );
}

type SummaryItemProps = {
  label: string;
  narrowLabel?: string;
  labelEnd?: string;
  value: string;
  strong?: boolean;
  className?: string;
  children?: ReactNode;
};

function SummaryItem({
  label,
  narrowLabel,
  labelEnd,
  value,
  strong = false,
  className,
  children,
}: SummaryItemProps) {
  return (
    <div className={cn("min-w-0 not-first:shrink-0", className)}>
      <dt className="flex items-center text-ink-secondary">
        {children}
        {narrowLabel && <span className="truncate sm:hidden">{narrowLabel}</span>}
        <span className={cn("truncate", narrowLabel && "hidden sm:inline")}>{label}</span>
        {labelEnd && <span className="whitespace-pre"> {labelEnd}</span>}
      </dt>
      <dd className={cn("text-base leading-7", strong && "text-xl leading-7 font-semibold")}>{value}</dd>
    </div>
  );
}

function LineKey({ className }: { className: string }) {
  return <span aria-hidden="true" className={cn("mr-2 h-0.5 w-4 shrink-0 rounded", className)} />;
}
