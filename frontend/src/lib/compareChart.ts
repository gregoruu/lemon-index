import {
  ageBandNames,
  ageBandOf,
  intervalText,
  type CompareModel,
  type PlacedCar,
} from "@/lib/compare";
import { ticksUpTo } from "@/lib/failureRateChart";
import { formatPercent } from "@/lib/format";
import { modelName } from "@/lib/modelSearch";
import { strings } from "@/strings";

export type CompareRow = {
  ageBand: string;
  cars: (CompareRowCar | undefined)[];
};

type CompareRowCar = {
  failureRate: number;
  confidenceInterval: [number, number];
  averageFailureRate: number;
};

export function compareRows(placedCars: PlacedCar[]): CompareRow[] {
  return ageBandNames.map((name) => compareRow(name, placedCars));
}

function compareRow(name: string, placedCars: PlacedCar[]): CompareRow {
  const cars: (CompareRowCar | undefined)[] = [undefined, undefined, undefined];
  for (const { slot, car } of placedCars) {
    const ageBand = ageBandOf(car, name);
    if (ageBand) {
      cars[slot] = {
        failureRate: ageBand.failureRate,
        confidenceInterval: [ageBand.lower, ageBand.upper],
        averageFailureRate: ageBand.averageFailureRate,
      };
    }
  }
  return { ageBand: name, cars };
}

export function modelLine(model: CompareModel): (number | null)[] {
  return ageBandNames.map((name) => {
    const index = model.ageBandNames.indexOf(name);
    return model.ageBands[index]?.failureRate ?? null;
  });
}

export function compareTicks(models: CompareModel[], placedCars: PlacedCar[]): number[] {
  const modelRates = models.flatMap((model) => model.ageBands.map((ageBand) => ageBand.failureRate));
  const upperLimits = placedCars.flatMap(({ car }) => car.ageBands.map((ageBand) => ageBand.upper));
  const highest = Math.max(0.05, ...modelRates, ...upperLimits);
  return ticksUpTo(highest);
}

export function loneAgeBands(rows: CompareRow[], slot: number): CompareRow[] {
  const rates = rows.map((row) => row.cars[slot]?.failureRate ?? null);
  return rows.filter((_, index) => isLone(rates, index));
}

export function isLone(rates: (number | null)[], index: number): boolean {
  const before = rates[index - 1] ?? null;
  const after = rates[index + 1] ?? null;
  return rates[index] !== null && before === null && after === null;
}

export function compareAnnouncement(placedCars: PlacedCar[], name: string | undefined): string {
  if (name === undefined || placedCars.length === 0) {
    return "";
  }
  const age = strings.failureRateChart.ageBand(name);
  const cars = placedCars.map((placedCar) => carAnnouncement(placedCar, name));
  return [`${age}.`, ...cars].join(" ");
}

function carAnnouncement({ car }: PlacedCar, name: string): string {
  const texts = strings.compare.chart;
  const ageBand = ageBandOf(car, name);
  if (!ageBand) {
    return texts.announcedGap(modelName(car));
  }
  const failureRate = formatPercent(ageBand.failureRate);
  const interval = intervalText(ageBand);
  const averageRate = formatPercent(ageBand.averageFailureRate);
  return texts.announcedCar(modelName(car), failureRate, interval, averageRate);
}

export function spreadApart(positions: number[], gap: number): number[] {
  const spread = [...positions];
  const topToBottom = positions.map((_, index) => index);
  topToBottom.sort((left, right) => positions[left] - positions[right]);
  for (let round = 0; round < 20; round++) {
    for (let index = 1; index < topToBottom.length; index++) {
      const above = topToBottom[index - 1];
      const below = topToBottom[index];
      const overlap = gap - (spread[below] - spread[above]);
      if (overlap > 0) {
        spread[above] -= overlap / 2;
        spread[below] += overlap / 2;
      }
    }
  }
  return spread;
}

export function shortened(text: string, longest: number): string {
  if (text.length <= longest) {
    return text;
  }
  const start = text.slice(0, longest - 1).trimEnd();
  return `${start}…`;
}
