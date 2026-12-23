import { CarMark } from "@/components/compare/CarMark";
import { ElevatedCard } from "@/components/shared/ElevatedCard";
import { ShareBar } from "@/components/shared/ShareBar";
import { carColor } from "@/lib/compare/carMark";
import { carName, type PlacedCar } from "@/lib/compare/compare";
import { comparedFaultGroups, type ComparedCar } from "@/lib/compare/compareFaults";
import { barScaleMaximum, faultGroupName } from "@/lib/model/faultGroups";
import { formatPercent } from "@/lib/format";
import { strings } from "@/strings";

export function CompareFaults({ placedCars }: { placedCars: PlacedCar[] }) {
  const faultGroups = comparedFaultGroups(placedCars);
  const maximum = barScaleMaximum(placedCars.flatMap(({ car }) => car.faultGroups));
  if (faultGroups.length === 0) {
    return null;
  }
  return (
    <ElevatedCard className="p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-lg font-semibold">{strings.faultGroups.heading}</h2>
        <ul className="fault-key flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-secondary">
          {placedCars.map(({ slot, car }) => (
            <li key={slot} className="flex items-center gap-2">
              <CarMark slot={slot} size={12} />
              {carName(car)}
            </li>
          ))}
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="h-4 w-0.5 bg-chart-average" />
            {strings.faultGroups.averageCar}
          </li>
        </ul>
      </div>
      <ul className="mt-3 divide-y divide-neutral-100">
        {faultGroups.map(({ code, cars }) => (
          <li
            key={code}
            className="compared-fault-group grid gap-x-6 gap-y-1.5 py-3 text-sm sm:grid-cols-[14rem_1fr] sm:items-center"
          >
            <h3 className="leading-tight">{faultGroupName(code)}</h3>
            <ul className="space-y-1">
              {cars.map((comparedCar) => (
                <CarShare key={comparedCar.slot} comparedCar={comparedCar} maximum={maximum} />
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </ElevatedCard>
  );
}

function CarShare({ comparedCar, maximum }: { comparedCar: ComparedCar; maximum: number }) {
  const { slot, car, faultGroup } = comparedCar;
  if (!faultGroup) {
    return null;
  }
  const share = formatPercent(faultGroup.share);
  const averageShare = formatPercent(faultGroup.averageShare);
  return (
    <li className="flex items-center gap-2">
      <CarMark slot={slot} size={10} />
      <span className="sr-only">{carName(car)}</span>
      <ShareBar
        share={faultGroup.share}
        averageShare={faultGroup.averageShare}
        maximum={maximum}
        color={carColor(slot)}
        className="h-4 flex-1"
        barClassName="h-2"
      />
      <span className="w-28 text-right text-xs text-ink-secondary tabular-nums">
        <span className="font-semibold text-ink">{share}</span>{" "}
        {strings.faultGroups.versus(averageShare)}
      </span>
    </li>
  );
}
