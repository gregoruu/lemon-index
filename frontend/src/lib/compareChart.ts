import {
  carName,
  intervalText,
  maxCars,
  shortName,
  spanAt,
  type CarNames,
  type PlacedCar,
} from "@/lib/compare";
import { ticksUpTo } from "@/lib/failureRateChart";
import { formatPercent } from "@/lib/format";
import { isOpenEnded, type YearSpan } from "@/lib/registrationYears";
import { strings } from "@/strings";

export type CompareRow = {
  year: number;
  cars: (CompareRowCar | undefined)[];
};

type CompareRowCar = {
  failureRate: number;
  confidenceInterval: [number, number];
  averageFailureRate: number;
};

export function compareRows(placedCars: PlacedCar[]): CompareRow[] {
  const ends = axisEnds(placedCars);
  if (ends.length === 0) {
    return [];
  }
  const [oldest, newest] = ends;
  const rows: CompareRow[] = [];
  for (let year = oldest.from; year <= newest.to; year++) {
    rows.push(compareRow(year, placedCars));
  }
  return rows;
}

function compareRow(year: number, placedCars: PlacedCar[]): CompareRow {
  const cars: (CompareRowCar | undefined)[] = new Array(maxCars).fill(undefined);
  for (const { slot, car } of placedCars) {
    const span = spanAt(car, year);
    if (span) {
      const { failureRate, lower, upper, averageFailureRate } = span.rate;
      cars[slot] = { failureRate, confidenceInterval: [lower, upper], averageFailureRate };
    }
  }
  return { year, cars };
}

export function axisEnds(placedCars: PlacedCar[]): YearSpan[] {
  const spans = placedCars.flatMap(({ car }) => car.spans);
  if (spans.length === 0) {
    return [];
  }
  const oldest = spans.reduce((first, span) => (startsBefore(span, first) ? span : first));
  const newest = spans.reduce((last, span) => (span.to > last.to ? span : last));
  return [oldest, newest];
}

function startsBefore(span: YearSpan, other: YearSpan): boolean {
  if (span.from === other.from) {
    return isOpenEnded(span) && !isOpenEnded(other);
  }
  return span.from < other.from;
}

export function compareTicks(placedCars: PlacedCar[]): number[] {
  const rates = placedCars.flatMap(({ car }) => car.spans.map((span) => span.rate));
  const heights = rates.flatMap((rate) => [rate.upper, rate.averageFailureRate]);
  const highest = Math.max(0.05, ...heights);
  return ticksUpTo(highest);
}

export function isLone(rates: (number | null)[], index: number): boolean {
  const before = rates[index - 1] ?? null;
  const after = rates[index + 1] ?? null;
  return rates[index] !== null && before === null && after === null;
}

export function carsOfYear(placedCars: PlacedCar[], year: number): PlacedCar[] {
  return placedCars.filter(({ car }) => spanAt(car, year) !== undefined);
}

export function compareAnnouncement(placedCars: PlacedCar[], activeYear: string | undefined): string {
  const year = Number(activeYear);
  const cars = carsOfYear(placedCars, year);
  if (cars.length === 0) {
    return "";
  }
  const heading = strings.registrationYears.firstRegistered(`${year}`);
  const announcements = cars.map((placedCar) => carAnnouncement(placedCar, year));
  return [`${heading}.`, ...announcements].join(" ");
}

function carAnnouncement({ car }: PlacedCar, year: number): string {
  const span = spanAt(car, year);
  if (!span) {
    return "";
  }
  const { rate } = span;
  const name = nameWithYears(carName(car), span);
  const failureRate = formatPercent(rate.failureRate);
  const interval = intervalText(rate);
  const averageRate = formatPercent(rate.averageFailureRate);
  return strings.compare.chart.announcedCar(name, failureRate, interval, averageRate);
}

function nameWithYears(name: string, span: YearSpan): string {
  const joined = span.from < span.to;
  return joined ? `${name}, ${span.label}` : name;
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

export function clearOfLines(label: LabelBox, points: Point[]): LabelBox {
  const lineSpace = 12;
  const labelEnd = label.x + label.width;
  const heights = points.filter(({ x }) => label.x <= x && x <= labelEnd).map(({ y }) => y);
  const shifts = [0, -18, 18, -30, 30, -42, 42];
  const places = shifts.map((shift) => label.y + shift);
  const clearPlace = places.find((place) =>
    heights.every((height) => Math.abs(height - place) >= lineSpace),
  );
  return { ...label, y: clearPlace ?? label.y };
}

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
