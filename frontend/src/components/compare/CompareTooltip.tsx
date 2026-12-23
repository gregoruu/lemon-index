import type { TooltipContentProps } from "recharts";
import { CarMark } from "@/components/compare/CarMark";
import { carName, intervalText, spanAt, type PlacedCar } from "@/lib/compare/compare";
import { carsOfYear } from "@/lib/compare/compareChart";
import { formatPercent } from "@/lib/format";
import type { YearSpan } from "@/lib/model/registrationYears";
import { strings } from "@/strings";

type CompareTooltipProps = Partial<Pick<TooltipContentProps, "active" | "label">> & {
  placedCars: PlacedCar[];
  detailed: boolean;
};

export function CompareTooltip({ placedCars, detailed, active, label }: CompareTooltipProps) {
  const year = Number(label);
  const cars = carsOfYear(placedCars, year);
  if (!active || cars.length === 0) {
    return null;
  }
  return (
    <div className="compare-tooltip w-72 max-w-[calc(100vw-4rem)] rounded-xl border border-black/10 bg-white p-3 text-sm shadow-lg">
      <p className="font-medium text-ink-secondary">{strings.registrationYears.firstRegistered(`${year}`)}</p>
      {cars.map((placedCar) => (
        <TooltipCar
          key={placedCar.slot}
          placedCar={placedCar}
          span={spanAt(placedCar.car, year)}
          detailed={detailed}
        />
      ))}
    </div>
  );
}

type TooltipCarProps = {
  placedCar: PlacedCar;
  span: YearSpan | undefined;
  detailed: boolean;
};

function TooltipCar({ placedCar, span, detailed }: TooltipCarProps) {
  const { slot, car } = placedCar;
  if (!span) {
    return null;
  }
  const joined = span.from < span.to;
  return (
    <div className="mt-2 grid grid-cols-[16px_1fr_auto] items-baseline gap-x-2">
      <span className="self-center">
        <CarMark slot={slot} size={14} />
      </span>
      <span className="truncate">{carName(car)}</span>
      <strong className="tabular-nums">
        {formatPercent(span.rate.failureRate)}
      </strong>
      {joined && (
        <span className="col-span-2 col-start-2 text-xs text-ink-secondary">{span.label}</span>
      )}
      {detailed && (
        <span className="col-span-2 col-start-2 flex flex-col text-xs text-ink-secondary tabular-nums">
          <TooltipDetail span={span} />
        </span>
      )}
    </div>
  );
}

function TooltipDetail({ span }: { span: YearSpan }) {
  const texts = strings.compare.chart;
  const interval = intervalText(span.rate);
  const averageRate = formatPercent(span.rate.averageFailureRate);
  return (
    <>
      <span>{texts.interval(interval)}</span>
      <span>{texts.average(averageRate)}</span>
    </>
  );
}
