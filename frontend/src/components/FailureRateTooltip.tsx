import type { ChartPoint } from "@/lib/failureRateChart";
import { strings } from "@/strings";

type FailureRateTooltipProps = {
  name: string;
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ChartPoint }>;
};

export function FailureRateTooltip({ name, active, payload }: FailureRateTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) {
    return null;
  }
  const texts = point.tooltip;
  return (
    <div className="failure-rate-tooltip w-72 max-w-[calc(100vw-4rem)] space-y-1 rounded-lg border border-black/10 bg-white p-3 text-sm text-ink shadow-lg">
      <p className="font-medium text-ink-secondary">{texts.years}</p>
      <p className="flex items-baseline gap-2">
        <LineKey className="stroke-chart-model" />
        <strong className="tabular-nums">{texts.failureRate}</strong>{" "}
        <span className="text-ink-secondary">{name}</span>
      </p>
      <p className="pl-6 text-xs text-ink-secondary tabular-nums">{texts.confidenceInterval}</p>
      <p className="flex items-baseline gap-2">
        <LineKey className="stroke-chart-average" />
        <strong className="tabular-nums">{texts.averageFailureRate}</strong>{" "}
        <span className="text-ink-secondary">{strings.failureRateChart.averageCarShort}</span>
      </p>
      <p className="flex justify-between gap-4 border-t border-black/10 pt-2 text-xs">
        <span className="text-ink-secondary">{texts.vehicles}</span>{" "}
        <span>{texts.comparison}</span>
      </p>
    </div>
  );
}

function LineKey({ className }: { className: string }) {
  return (
    <svg width="16" height="4" aria-hidden="true" className="shrink-0">
      <line x1="1" x2="15" y1="2" y2="2" strokeWidth="2" strokeLinecap="round" className={className} />
    </svg>
  );
}
