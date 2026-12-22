import { expect, test } from "vitest";
import type { Generation, RegistrationYearFailureRate } from "@/lib/api/models";
import {
  isOpenEnded,
  spansOfGeneration,
  yearDomain,
  yearSpans,
  yearTicks,
} from "./registrationYears";

const e90: Generation = {
  code: "E90",
  slug: "e90",
  fromYear: 2005,
  toYear: 2011,
  source: "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)",
};

const g20: Generation = {
  code: "G20",
  slug: "g20",
  fromYear: 2019,
  source: "https://en.wikipedia.org/wiki/BMW_3_Series_(G20)",
};

function rate(fromYear: number, toYear: number): RegistrationYearFailureRate {
  return {
    fromYear,
    toYear,
    vehicles: 200,
    failedVehicles: 40,
    failureRate: 0.2,
    lower: 0.15,
    upper: 0.26,
    averageFailureRate: 0.2,
    comparison: "ABOUT_AVERAGE",
  };
}

function singleYears(fromYear: number, toYear: number): RegistrationYearFailureRate[] {
  const rates: RegistrationYearFailureRate[] = [];
  for (let year = fromYear; year <= toYear; year++) {
    rates.push(rate(year, year));
  }
  return rates;
}

test("labels a single year with the year", () => {
  const [span] = yearSpans([rate(2008, 2008)]);

  expect(span.label).toBe("2008");
});

test("labels joined years with the first and the last one", () => {
  const [span] = yearSpans([rate(2006, 2008)]);

  expect(span.label).toBe("2006–2008");
});

test("draws a long oldest group as three years with an open end", () => {
  const [span] = yearSpans([rate(1937, 1983), rate(1984, 1985)]);

  expect(span.label).toBe("1983 and older");
  expect(span.from).toBe(1981);
  expect(span.to).toBe(1983);
  expect(isOpenEnded(span)).toBe(true);
});

test("draws a short oldest group over all of its years", () => {
  const [span] = yearSpans([rate(1990, 1999)]);

  expect(span.label).toBe("1990–1999");
  expect(span.from).toBe(1990);
  expect(isOpenEnded(span)).toBe(false);
});

test("draws a long newer group over all of its years", () => {
  const spans = yearSpans([rate(1990, 1994), rate(1995, 2019)]);

  const newest = spans[1];
  expect(newest.label).toBe("1995–2019");
  expect(newest.from).toBe(1995);
});

test("keeps every year on the model page", () => {
  const spans = yearSpans(singleYears(2003, 2007));

  const shown = spansOfGeneration(spans, undefined);

  expect(shown).toHaveLength(5);
});

test("keeps only the years of a generation", () => {
  const spans = yearSpans(singleYears(2003, 2013));

  const shown = spansOfGeneration(spans, e90);

  const labels = shown.map((span) => span.label);
  expect(labels).toEqual(["2005", "2006", "2007", "2008", "2009", "2010", "2011"]);
});

test("keeps every year from the start of the newest generation", () => {
  const spans = yearSpans(singleYears(2017, 2021));

  const shown = spansOfGeneration(spans, g20);

  const labels = shown.map((span) => span.label);
  expect(labels).toEqual(["2019", "2020", "2021"]);
});

test("leaves a little space around the first and the last year", () => {
  const spans = yearSpans(singleYears(2005, 2014));

  const domain = yearDomain(spans);

  expect(domain).toEqual([2004.5, 2014.5]);
});

test("makes the axis at least six years wide", () => {
  const spans = yearSpans([rate(2010, 2010)]);

  const [first, last] = yearDomain(spans);

  expect(last - first).toBe(6);
});

test("marks every year when there is space", () => {
  const spans = yearSpans(singleYears(2005, 2009));

  const ticks = yearTicks(spans, 8);

  expect(ticks).toEqual([2005, 2006, 2007, 2008, 2009]);
});

test("marks only some of the years when there are many", () => {
  const spans = yearSpans(singleYears(1986, 2021));

  const ticks = yearTicks(spans, 8);

  expect(ticks).toEqual([1990, 1995, 2000, 2005, 2010, 2015, 2020]);
});

test("marks the open end and leaves space for its label", () => {
  const spans = yearSpans([rate(1937, 1983), ...singleYears(1984, 2021)]);

  const ticks = yearTicks(spans, 22);

  expect(ticks.slice(0, 3)).toEqual([1982, 1986, 1988]);
});
