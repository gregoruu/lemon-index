import type { ReactNode } from "react";
import { CompareChart } from "@/components/compare/CompareChart";
import { ElevatedCard } from "@/components/shared/ElevatedCard";
import type { PlacedCar } from "@/lib/compare/compare";
import { strings } from "@/strings";

type CompareChartCardProps = {
  placedCars: PlacedCar[];
  highlightedSlot: number | undefined;
  onPickLine: (slot: number) => void;
};

export function CompareChartCard({
  placedCars,
  highlightedSlot,
  onPickLine,
}: CompareChartCardProps) {
  const texts = strings.compare.chart;
  const onlySlot = placedCars.length === 1 ? placedCars[0].slot : undefined;
  const averageSlot = highlightedSlot ?? onlySlot;
  const hasYears = placedCars.some(({ car }) => car.spans.length > 0);
  if (!hasYears) {
    return <EmptyChart text={placedCars.length === 0 ? texts.empty : texts.tooFewResults} />;
  }
  return (
    <ElevatedCard className="p-3 sm:p-6 sm:pb-4">
      <div className="h-[clamp(360px,100svh_-_380px,600px)]">
        <CompareChart
          placedCars={placedCars}
          highlightedSlot={highlightedSlot}
          averageSlot={averageSlot}
          onPickLine={onPickLine}
        />
      </div>
      <ChartKey />
    </ElevatedCard>
  );
}

function EmptyChart({ text }: { text: string }) {
  return (
    <ElevatedCard className="p-3 sm:p-6">
      <p className="flex h-[clamp(240px,100svh_-_480px,480px)] items-center justify-center text-center text-ink-secondary">
        {text}
      </p>
    </ElevatedCard>
  );
}

function ChartKey() {
  const texts = strings.failureRateChart;
  return (
    <div className="flex min-h-10 flex-wrap items-center gap-x-6 gap-y-1 pt-2 pl-2 text-xs text-ink-secondary">
      <KeyItem text={texts.confidenceInterval}>
        <rect y="1" width="24" height="10" rx="2" fill="var(--color-chart-average)" fillOpacity="0.25" />
      </KeyItem>
      <KeyItem text={strings.registrationYears.averageCar}>
        <path
          d="M1 6H24"
          stroke="var(--color-chart-average)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </KeyItem>
    </div>
  );
}

type KeyItemProps = {
  text: string;
  children: ReactNode;
};

function KeyItem({ text, children }: KeyItemProps) {
  return (
    <span className="flex items-center gap-2">
      <svg width="24" height="12" aria-hidden="true">
        {children}
      </svg>
      {text}
    </span>
  );
}
