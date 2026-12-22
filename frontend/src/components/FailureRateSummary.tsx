import type { ReactNode } from "react";
import type { RegistrationYearFailureRate } from "@/lib/api/models";
import { intervalText } from "@/lib/failureRateChart";
import { formatCount, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type FailureRateSummaryProps = {
  name: string;
  total: RegistrationYearFailureRate | undefined;
};

export function FailureRateSummary({ name, total }: FailureRateSummaryProps) {
  const texts = strings.registrationYears;
  if (!total) {
    return (
      <p className="h-full content-center text-sm text-ink-secondary">{texts.tooFewResults(name)}</p>
    );
  }
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 text-sm whitespace-nowrap tabular-nums sm:flex sm:gap-x-10">
      <SummaryItem label={name} value={formatPercent(total.failureRate)} strong>
        <LineKey className="bg-chart-model" />
      </SummaryItem>
      <SummaryItem
        label={strings.failureRateChart.averageCarShort}
        value={formatPercent(total.averageFailureRate)}
        strong
      >
        <LineKey className="bg-chart-average" />
      </SummaryItem>
      <SummaryItem label={texts.interval} value={intervalText(total)}>
        <span aria-hidden="true" className="h-3 w-4 shrink-0 rounded-sm bg-chart-band" />
      </SummaryItem>
      <SummaryItem label={strings.modelPage.inspectionResults} value={formatCount(total.vehicles)} />
    </dl>
  );
}

type SummaryItemProps = {
  label: string;
  value: string;
  strong?: boolean;
  children?: ReactNode;
};

function SummaryItem({ label, value, strong = false, children }: SummaryItemProps) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-2 text-ink-secondary">
        {children}
        <span className="truncate">{label}</span>
      </dt>
      <dd className={cn("text-base leading-7", strong && "text-xl leading-7 font-semibold")}>{value}</dd>
    </div>
  );
}

function LineKey({ className }: { className: string }) {
  return <span aria-hidden="true" className={cn("h-0.5 w-4 shrink-0 rounded", className)} />;
}
