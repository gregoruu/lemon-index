import {
  ageBandNames,
  ageBandOf,
  carName,
  intervalText,
  maxCars,
  shortName,
  type CarNames,
  type CompareModel,
  type PlacedCar,
} from "@/lib/compare";
import { ticksUpTo } from "@/lib/failureRateChart";
import { formatPercent } from "@/lib/format";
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
  const cars: (CompareRowCar | undefined)[] = new Array(maxCars).fill(undefined);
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
    return texts.announcedGap(carName(car));
  }
  const failureRate = formatPercent(ageBand.failureRate);
  const interval = intervalText(ageBand);
  const averageRate = formatPercent(ageBand.averageFailureRate);
  return texts.announcedCar(carName(car), failureRate, interval, averageRate);
}

export type Point = {
  x: number;
  y: number;
};

type Line = {
  slot: number;
  points: Point[];
};

export function nearestLine(lines: Line[], click: Point): number | undefined {
  let nearestSlot: number | undefined;
  let nearestDistance = Infinity;
  for (const { slot, points } of lines) {
    for (const point of points) {
      const distance = Math.hypot(point.x - click.x, point.y - click.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestSlot = slot;
      }
    }
  }
  return nearestSlot;
}

export type LabelBox = {
  x: number;
  y: number;
  width: number;
};

export function spreadApart(labels: LabelBox[], gap: number): number[] {
  const positions = labels.map((label) => label.y);
  const topToBottom = labels.map((_, index) => index);
  topToBottom.sort((left, right) => labels[left].y - labels[right].y);
  const crossingPairs = topToBottom.flatMap((above, order) => {
    const lower = topToBottom.slice(order + 1);
    const crossing = lower.filter((below) => shareWidth(labels[above], labels[below]));
    return crossing.map((below) => ({ above, below }));
  });
  for (let round = 0; round < 20; round++) {
    for (const { above, below } of crossingPairs) {
      const overlap = gap - (positions[below] - positions[above]);
      if (overlap > 0) {
        positions[above] -= overlap / 2;
        positions[below] += overlap / 2;
      }
    }
  }
  return positions;
}

function shareWidth(first: LabelBox, second: LabelBox): boolean {
  const firstEnd = first.x + first.width;
  const secondEnd = second.x + second.width;
  return first.x < secondEnd && second.x < firstEnd;
}

export function textWidth(text: string, fontSize: number): number {
  const widestAverageCharacter = 0.65;
  return text.length * fontSize * widestAverageCharacter;
}

export function endLabelText(car: CarNames, chosenCars: CarNames[], longest: number): string {
  const code = shortCode(car);
  if (code === undefined) {
    return shortened(shortName(car), longest);
  }
  const modelSpace = longest - code.length - 1;
  const modelWithCode = `${shortened(car.model, modelSpace)} ${code}`;
  const modelRecognisable = car.model.length <= modelSpace || modelSpace >= 8;
  if (modelRecognisable) {
    return modelWithCode;
  }
  const sameCodeCars = chosenCars.filter((chosenCar) => shortCode(chosenCar) === code);
  if (sameCodeCars.length <= 1) {
    return shortened(code, longest);
  }
  return modelSpace >= 4 ? modelWithCode : shortened(car.model, longest);
}

function shortCode(car: CarNames): string | undefined {
  return car.generationCode?.replace(/ gen$/, "");
}

export function shortened(text: string, longest: number): string {
  if (text.length <= longest) {
    return text;
  }
  const start = text.slice(0, longest - 1).trimEnd();
  return `${start}…`;
}
