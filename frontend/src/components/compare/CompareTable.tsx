"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { CarMark } from "@/components/compare/CarMark";
import { ElevatedCard } from "@/components/ElevatedCard";
import {
  carName,
  inspectionResultsOf,
  intervalText,
  type PlacedCar,
} from "@/lib/compare";
import { firstRowCount, yearsRows, type YearsCell } from "@/lib/compareTable";
import { formatCount, formatPercent } from "@/lib/format";
import { strings } from "@/strings";

export function CompareTable({ placedCars }: { placedCars: PlacedCar[] }) {
  const texts = strings.compare.table;
  const [addedRows, setAddedRows] = useState(0);
  const allRows = yearsRows(placedCars);
  const rowCount = firstRowCount(placedCars, allRows) + addedRows;
  const rows = allRows.slice(0, rowCount);
  const hasMore = rowCount < allRows.length;
  const hasGaps = rows.some((row) => row.cells.some((cell) => !cell.span));
  if (rows.length === 0) {
    return null;
  }
  const carCount = { "--car-count": placedCars.length } as CSSProperties;
  return (
    <ElevatedCard className="p-4 sm:p-6">
      <h2 className="text-lg font-semibold">{strings.modelPage.allNumbers}</h2>
      <p id="compare-table-explanation" className="pt-1 pb-3 text-xs text-ink-secondary">
        {texts.caption}
      </p>
      <div
        role="region"
        aria-label={strings.modelPage.allNumbers}
        tabIndex={0}
        className="overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-chart-model"
      >
        <table
          aria-labelledby="compare-table-explanation"
          style={carCount}
          className="w-full min-w-[calc(4.5rem+var(--car-count)*5.2rem)] table-fixed text-sm tabular-nums sm:min-w-[calc(6rem+var(--car-count)*11.5rem)]"
        >
          <thead>
            <tr className="border-b border-neutral-200 align-bottom">
              <th
                scope="col"
                className="sticky left-0 w-18 bg-white py-2 text-left font-medium text-ink-secondary sm:w-24"
              >
                {texts.firstRegistered}
              </th>
              {placedCars.map((placedCar) => (
                <CarHeader key={placedCar.slot} placedCar={placedCar} />
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.to}
                className="h-[76px] border-b border-neutral-100 align-top last:border-0 sm:h-[61px]"
              >
                <th
                  scope="row"
                  className="sticky left-0 bg-white py-2.5 text-left font-normal text-ink-secondary"
                >
                  {row.label}
                </th>
                {row.cells.map((cell) => (
                  <RateCell key={cell.slot} cell={cell} rowLabel={row.label} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasMore && (
        <button
          type="button"
          onClick={() => setAddedRows(addedRows + 10)}
          className="mt-3 cursor-pointer rounded-full border border-neutral-200 px-4 py-2 text-sm font-medium outline-none hover:border-neutral-400 focus-visible:ring-2 focus-visible:ring-chart-model"
        >
          {texts.showMore}
        </button>
      )}
      {hasGaps && <p className="pt-3 text-xs text-ink-secondary">{texts.noRateNote}</p>}
    </ElevatedCard>
  );
}

function CarHeader({ placedCar }: { placedCar: PlacedCar }) {
  const { slot, car } = placedCar;
  const results = inspectionResultsOf(car);
  return (
    <th scope="col" className="py-2 pl-2 text-left text-xs font-semibold sm:text-sm">
      <span className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
        <CarMark slot={slot} size={14} />
        <Link
          href={`/models/${car.key}`}
          className="min-w-0 break-words decoration-neutral-300 underline-offset-4 hover:decoration-ink"
        >
          {carName(car)}
        </Link>
      </span>{" "}
      {results > 0 && (
        <span className="block pt-0.5 text-xs font-normal text-ink-secondary">
          {strings.compare.table.totalResults(formatCount(results))}
        </span>
      )}
    </th>
  );
}

function RateCell({ cell, rowLabel }: { cell: YearsCell; rowLabel: string }) {
  const texts = strings.compare.table;
  const { span, rowCount } = cell;
  if (!span) {
    return <td className="py-2.5 pl-2 text-neutral-500">{texts.noRate}</td>;
  }
  const { rate, label } = span;
  const failureRate = formatPercent(rate.failureRate);
  const interval = intervalText(rate);
  const averageRate = formatPercent(rate.averageFailureRate);
  const results = formatCount(rate.vehicles);
  return (
    <td rowSpan={rowCount} className="py-2.5 pl-2">
      {label !== rowLabel && <span className="block text-xs text-ink-secondary">{label}</span>}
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
