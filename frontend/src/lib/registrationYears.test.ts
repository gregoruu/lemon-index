import { expect, test } from "vitest";
import type { Generation, RegistrationYearFailureRate } from "@/lib/api/models";
import {
  isOpenEnded,
  loneYears,
  oldestTickText,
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
  const [span] = yearSpans([rate(2008, 2008)], []);

  expect(span.label).toBe("2008");
});

test("labels joined years with the first and the last one", () => {
  const [span] = yearSpans([rate(2006, 2008)], []);

  expect(span.label).toBe("2006–2008");
});

test("draws a long oldest group as three years with an open end", () => {
  const [span] = yearSpans([rate(1937, 1983), rate(1984, 1985)], []);

  expect(span.label).toBe("1983 and older");
  expect(span.from).toBe(1981);
  expect(span.to).toBe(1983);
  expect(isOpenEnded(span)).toBe(true);
});

test("draws a long group of the first generation over all of its years", () => {
  const [span] = yearSpans([rate(2005, 2016), rate(2019, 2021)], [e90, g20]);

  expect(span.label).toBe("2005–2016");
  expect(span.from).toBe(2005);
  expect(isOpenEnded(span)).toBe(false);
});

test("draws a long group before the first generation with an open end", () => {
  const [span] = yearSpans([rate(1937, 1983), rate(2005, 2005)], [e90, g20]);

  expect(span.label).toBe("1983 and older");
  expect(span.from).toBe(1981);
});

test("draws a short oldest group over all of its years", () => {
  const [span] = yearSpans([rate(1990, 1999)], []);

  expect(span.label).toBe("1990–1999");
  expect(span.from).toBe(1990);
  expect(isOpenEnded(span)).toBe(false);
});

test("draws a long newer group over all of its years", () => {
  const spans = yearSpans([rate(1990, 1994), rate(1995, 2019)], []);

  const newest = spans[1];
  expect(newest.label).toBe("1995–2019");
  expect(newest.from).toBe(1995);
});

test("keeps every year on the model page", () => {
  const spans = yearSpans(singleYears(2003, 2007), []);

  const shown = spansOfGeneration(spans, undefined);

  expect(shown).toHaveLength(5);
});

test("keeps only the years of a generation", () => {
  const spans = yearSpans(singleYears(2003, 2013), []);

  const shown = spansOfGeneration(spans, e90);

  const labels = shown.map((span) => span.label);
  expect(labels).toEqual(["2005", "2006", "2007", "2008", "2009", "2010", "2011"]);
});

test("keeps every year from the start of the newest generation", () => {
  const spans = yearSpans(singleYears(2017, 2021), []);

  const shown = spansOfGeneration(spans, g20);

  const labels = shown.map((span) => span.label);
  expect(labels).toEqual(["2019", "2020", "2021"]);
});

test("leaves a little space around the first and the last year", () => {
  const spans = yearSpans(singleYears(2005, 2014), []);

  const domain = yearDomain(spans);

  expect(domain).toEqual([2004.5, 2014.5]);
});

test("makes the axis at least six years wide", () => {
  const spans = yearSpans([rate(2010, 2010)], []);

  const [first, last] = yearDomain(spans);

  expect(last - first).toBe(6);
});

test("marks every year when there is space", () => {
  const spans = yearSpans(singleYears(2005, 2010), []);

  const ticks = yearTicks(spans, 285);

  expect(ticks).toEqual([2005, 2006, 2007, 2008, 2009, 2010]);
});

test("marks fewer years when the plot is narrower", () => {
  const spans = yearSpans(singleYears(1986, 2021), []);

  const wide = yearTicks(spans, 1040);
  const narrow = yearTicks(spans, 285);

  expect(wide.slice(0, 3)).toEqual([1986, 1988, 1990]);
  expect(narrow).toEqual([1990, 2000, 2010, 2020]);
});

test("leaves at least 40 pixels between two marked years", () => {
  const spans = yearSpans(singleYears(1986, 2021), []);
  const plotWidth = 540;

  const ticks = yearTicks(spans, plotWidth);

  const yearWidth = plotWidth / 36;
  const distance = (ticks[1] - ticks[0]) * yearWidth;
  expect(distance).toBeGreaterThanOrEqual(40);
});

test("marks a lone odd year on a narrow plot", () => {
  const spans = yearSpans([rate(2019, 2019)], []);

  const ticks = yearTicks(spans, 215);

  expect(ticks).toEqual([2019]);
});

test("leaves out a last year whose label would be cut off", () => {
  const spans = yearSpans(singleYears(1980, 2020), []);

  const ticks = yearTicks(spans, 215);

  expect(ticks).toEqual([1980, 1990, 2000, 2010]);
});

test("marks the open end and leaves space for its label", () => {
  const spans = yearSpans([rate(1937, 1983), ...singleYears(1984, 2021)], []);

  const ticks = yearTicks(spans, 1040);

  expect(ticks.slice(0, 3)).toEqual([1982, 1986, 1988]);
});

test("marks the open end only once when a year is wide", () => {
  const spans = yearSpans([rate(1998, 2016), ...singleYears(2017, 2020)], []);

  const ticks = yearTicks(spans, 650);

  expect(ticks).toEqual([2015, 2017, 2018, 2019, 2020]);
});

test("shortens the label of the open end on a narrow plot", () => {
  const [oldest] = yearSpans([rate(1937, 1983)], []);

  expect(oldestTickText(oldest, 1040)).toBe("1983 and older");
  expect(oldestTickText(oldest, 285)).toBe("≤1983");
});

test("has no label for the open end when every year is drawn", () => {
  const [oldest] = yearSpans([rate(1984, 1985)], []);

  expect(oldestTickText(oldest, 1040)).toBeUndefined();
});

test("finds the years that stand alone between gaps", () => {
  const spans = yearSpans(
    [rate(2000, 2001), rate(2004, 2004), rate(2012, 2012), rate(2013, 2013)],
    [],
  );

  const lone = loneYears(spans);

  const labels = lone.map((span) => span.label);
  expect(labels).toEqual(["2004"]);
});
