import Link from "next/link";
import { CarMark } from "@/components/compare/CarMark";
import { ElevatedCard } from "@/components/ElevatedCard";
import {
  ageBandNames,
  ageBandOf,
  intervalText,
  type CarAgeBand,
  type PlacedCar,
} from "@/lib/compare";
import { formatCount, formatPercent } from "@/lib/format";
import { modelName } from "@/lib/modelSearch";
import { strings } from "@/strings";

export function CompareTable({ placedCars }: { placedCars: PlacedCar[] }) {
  const texts = strings.compare.table;
  const hasGaps = placedCars.some(({ car }) => car.ageBands.length < ageBandNames.length);
  return (
    <ElevatedCard className="p-4 sm:p-6">
      <h2 className="text-lg font-semibold">{strings.modelPage.allNumbers}</h2>
      <table className="w-full table-fixed text-sm tabular-nums">
        <caption className="pt-1 pb-3 text-left text-xs text-ink-secondary">{texts.caption}</caption>
        <thead>
          <tr className="border-b border-neutral-200 align-bottom">
            <th
              scope="col"
              className="w-12 py-2 text-left font-medium text-ink-secondary sm:w-24"
            >
              {texts.age}
            </th>
            {placedCars.map((placedCar) => (
              <CarHeader key={placedCar.slot} placedCar={placedCar} />
            ))}
          </tr>
        </thead>
        <tbody>
          {ageBandNames.map((name) => (
            <tr
              key={name}
              className="h-[76px] border-b border-neutral-100 align-top last:border-0 sm:h-[61px]"
            >
              <th scope="row" className="py-2.5 text-left font-normal text-ink-secondary">
                {name}
              </th>
              {placedCars.map(({ slot, car }) => (
                <RateCell key={slot} ageBand={ageBandOf(car, name)} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {hasGaps && <p className="pt-3 text-xs text-ink-secondary">{texts.noRateNote}</p>}
    </ElevatedCard>
  );
}

function CarHeader({ placedCar }: { placedCar: PlacedCar }) {
  const { slot, car } = placedCar;
  return (
    <th scope="col" className="py-2 pl-2 text-left font-semibold">
      <span className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
        <CarMark slot={slot} size={14} />
        <Link
          href={`/models/${car.key}`}
          className="min-w-0 break-words decoration-neutral-300 underline-offset-4 hover:decoration-ink"
        >
          {modelName(car)}
        </Link>
      </span>
    </th>
  );
}

function RateCell({ ageBand }: { ageBand: CarAgeBand | undefined }) {
  const texts = strings.compare.table;
  if (!ageBand) {
    return <td className="py-2.5 pl-2 text-neutral-500">{texts.noRate}</td>;
  }
  const failureRate = formatPercent(ageBand.failureRate);
  const interval = intervalText(ageBand);
  const averageRate = formatPercent(ageBand.averageFailureRate);
  const results = formatCount(ageBand.vehicles);
  return (
    <td className="py-2.5 pl-2">
      <span className="text-base font-semibold">{failureRate}</span>{" "}
      <span className="block text-xs text-ink-secondary sm:ml-1 sm:inline">{interval}</span>
      <span className="block text-xs text-ink-secondary">
        <span className="sm:hidden">{texts.averageNarrow}</span>
        <span className="hidden sm:inline">{texts.average}</span> {averageRate}
        <span className="hidden sm:inline">{texts.results(results)}</span>
      </span>
    </td>
  );
}
