import type { TooltipContentProps } from "recharts";
import { CarMark } from "@/components/compare/CarMark";
import { ageBandOf, intervalText, type CarAgeBand, type PlacedCar } from "@/lib/compare";
import { formatPercent } from "@/lib/format";
import { modelName } from "@/lib/modelSearch";
import { strings } from "@/strings";

type CompareTooltipProps = Partial<Pick<TooltipContentProps, "active" | "label">> & {
  placedCars: PlacedCar[];
  detailed: boolean;
};

export function CompareTooltip({ placedCars, detailed, active, label }: CompareTooltipProps) {
  if (!active || label === undefined || placedCars.length === 0) {
    return null;
  }
  const name = label.toString();
  return (
    <div className="compare-tooltip w-72 max-w-[calc(100vw-4rem)] rounded-xl border border-black/10 bg-white p-3 text-sm shadow-lg">
      <p className="font-medium text-ink-secondary">{strings.failureRateChart.ageBand(name)}</p>
      {placedCars.map((placedCar) => (
        <TooltipCar
          key={placedCar.slot}
          placedCar={placedCar}
          ageBand={ageBandOf(placedCar.car, name)}
          detailed={detailed}
        />
      ))}
    </div>
  );
}

type TooltipCarProps = {
  placedCar: PlacedCar;
  ageBand: CarAgeBand | undefined;
  detailed: boolean;
};

function TooltipCar({ placedCar, ageBand, detailed }: TooltipCarProps) {
  const { slot, car } = placedCar;
  return (
    <div className="mt-2 grid grid-cols-[16px_1fr_auto] items-baseline gap-x-2">
      <span className="self-center">
        <CarMark slot={slot} size={14} />
      </span>
      <span className="truncate">{modelName(car)}</span>
      <strong className="tabular-nums">
        {ageBand ? formatPercent(ageBand.failureRate) : strings.compare.table.noRate}
      </strong>
      {detailed && (
        <span className="col-span-2 col-start-2 flex justify-between text-xs text-ink-secondary tabular-nums">
          {ageBand ? <TooltipDetail ageBand={ageBand} /> : strings.compare.chart.tooFewResults}
        </span>
      )}
    </div>
  );
}

function TooltipDetail({ ageBand }: { ageBand: CarAgeBand }) {
  const texts = strings.compare.chart;
  const interval = intervalText(ageBand);
  const averageRate = formatPercent(ageBand.averageFailureRate);
  return (
    <>
      <span>{texts.interval(interval)}</span>
      <span>{texts.average(averageRate)}</span>
    </>
  );
}
