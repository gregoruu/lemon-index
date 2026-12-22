import type { ReactNode } from "react";
import { CompareChart } from "@/components/compare/CompareChart";
import { ExampleComparisons } from "@/components/compare/ExampleComparisons";
import { ElevatedCard } from "@/components/ElevatedCard";
import type { CompareModel, PlacedCar } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type CompareChartCardProps = {
  models: CompareModel[];
  placedCars: PlacedCar[];
  highlightedSlot: number | undefined;
  empty: boolean;
  onChooseExample: (keys: string[]) => void;
};

export function CompareChartCard({
  models,
  placedCars,
  highlightedSlot,
  empty,
  onChooseExample,
}: CompareChartCardProps) {
  const onlySlot = placedCars.length === 1 ? placedCars[0].slot : undefined;
  const averageSlot = highlightedSlot ?? onlySlot;
  return (
    <ElevatedCard className="p-3 sm:p-6 sm:pb-4">
      <div className="relative h-[clamp(380px,100svh_-_400px,600px)]">
        <CompareChart
          models={models}
          placedCars={placedCars}
          highlightedSlot={highlightedSlot}
          averageSlot={averageSlot}
        />
        {empty && <ExampleComparisons models={models} onChoose={onChooseExample} />}
      </div>
      <ChartKey averageShown={averageSlot !== undefined} />
    </ElevatedCard>
  );
}

function ChartKey({ averageShown }: { averageShown: boolean }) {
  const texts = strings.failureRateChart;
  return (
    <div className="flex min-h-10 flex-wrap items-center gap-x-6 gap-y-1 pt-2 pl-2 text-xs text-ink-secondary">
      <KeyItem text={strings.compare.chart.everyModel}>
        <path d="M0 6H15" stroke="var(--color-ink)" strokeOpacity="0.25" />
        <circle cx="21" cy="6" r="1.5" fill="var(--color-ink)" fillOpacity="0.4" />
      </KeyItem>
      <KeyItem text={texts.confidenceInterval}>
        <rect y="1" width="24" height="10" rx="2" fill="var(--color-chart-average)" fillOpacity="0.25" />
      </KeyItem>
      <KeyItem text={texts.averageCar} hidden={!averageShown}>
        <path
          d="M1 6H24"
          stroke="var(--color-chart-average)"
          strokeWidth="2"
          strokeDasharray="2 5"
          strokeLinecap="round"
        />
      </KeyItem>
    </div>
  );
}

type KeyItemProps = {
  text: string;
  children: ReactNode;
  hidden?: boolean;
};

function KeyItem({ text, children, hidden }: KeyItemProps) {
  return (
    <span className={cn("flex items-center gap-2", hidden && "invisible")}>
      <svg width="24" height="12" aria-hidden="true">
        {children}
      </svg>
      {text}
    </span>
  );
}
