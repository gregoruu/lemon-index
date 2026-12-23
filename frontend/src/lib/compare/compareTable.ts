import { spanAt, type PlacedCar } from "@/lib/compare/compare";
import { yearsLabel, type YearSpan } from "@/lib/model/registrationYears";

export type YearsRow = {
  from: number;
  to: number;
  label: string;
  cells: YearsCell[];
};

export type YearsCell = {
  slot: number;
  span?: YearSpan;
  rowCount: number;
};

type Years = {
  from: number;
  to: number;
};

export function yearsRows(placedCars: PlacedCar[]): YearsRow[] {
  const newestFirst = sharedYears(placedCars).toReversed();
  return newestFirst.map((years) => {
    const cells = placedCars.flatMap((placedCar) => cellsOf(placedCar, years, newestFirst));
    return { ...years, label: rowLabel(placedCars, years), cells };
  });
}

export function firstRowCount(placedCars: PlacedCar[], rows: YearsRow[]): number {
  const fewest = 5;
  const most = 10;
  const lastSharedRow = rows.findLastIndex((row) =>
    placedCars.every(({ car }) => spanAt(car, row.to)),
  );
  if (lastSharedRow === -1) {
    return most;
  }
  return Math.min(Math.max(lastSharedRow + 1, fewest), most);
}

function sharedYears(placedCars: PlacedCar[]): Years[] {
  const spans = placedCars.flatMap(({ car }) => car.spans);
  const starts = new Set(spans.flatMap((span) => [span.from, span.to + 1]));
  const oldestFirst = [...starts].sort((left, right) => left - right);
  const periods = oldestFirst.slice(0, -1).map((from, index) => {
    return { from, to: oldestFirst[index + 1] - 1 };
  });
  return periods.filter(({ from }) => placedCars.some(({ car }) => spanAt(car, from)));
}

function cellsOf({ slot, car }: PlacedCar, years: Years, newestFirst: Years[]): YearsCell[] {
  const span = spanAt(car, years.to);
  if (!span) {
    return [{ slot, rowCount: 1 }];
  }
  const startsInThisRow = span.to === years.to;
  if (!startsInThisRow) {
    return [];
  }
  const rowsOfSpan = newestFirst.filter(({ from, to }) => span.from <= from && to <= span.to);
  return [{ slot, span, rowCount: rowsOfSpan.length }];
}

function rowLabel(placedCars: PlacedCar[], years: Years): string {
  const spans = placedCars.flatMap(({ car }) => spanAt(car, years.to) ?? []);
  const wholeSpan = spans.find((span) => span.from === years.from && span.to === years.to);
  return wholeSpan?.label ?? yearsLabel(years.from, years.to);
}
