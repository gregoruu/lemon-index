import type { ModelFailureRates } from "@/lib/api/models";
import { yearSpans } from "@/lib/model/registrationYears";

export type CarBody = "sedan" | "hatchback" | "estate" | "suv";

export type LinePick = {
  makeSlug: string;
  modelSlug: string;
  year: number;
  body: CarBody;
  color: string;
};

export type LineCar = {
  href: string;
  name: string;
  years: string;
  body: CarBody;
  color: string;
  failureRate: number;
  averageFailureRate: number;
};

export const linePicks: LinePick[] = [
  { makeSlug: "audi", modelSlug: "a4", year: 2010, body: "sedan", color: "#c5ced9" },
  { makeSlug: "volkswagen", modelSlug: "passat", year: 2004, body: "estate", color: "#8cc5a2" },
  { makeSlug: "honda", modelSlug: "cr-v", year: 2015, body: "suv", color: "#7fb2ee" },
  { makeSlug: "opel", modelSlug: "astra", year: 2003, body: "hatchback", color: "#e3cf94" },
  { makeSlug: "toyota", modelSlug: "corolla", year: 2016, body: "sedan", color: "#a5cbdc" },
  { makeSlug: "volvo", modelSlug: "v70", year: 2005, body: "estate", color: "#d3ae94" },
];

export function toLineCar(pick: LinePick, failureRates: ModelFailureRates): LineCar | undefined {
  const { registrationYears, generations } = failureRates;
  const spans = yearSpans(registrationYears, generations);
  const span = spans.find(({ from, to }) => from <= pick.year && pick.year <= to);
  if (!span) {
    return undefined;
  }
  return {
    href: `/models/${pick.makeSlug}/${pick.modelSlug}`,
    name: `${failureRates.make} ${failureRates.model}`,
    years: span.label,
    body: pick.body,
    color: pick.color,
    failureRate: span.rate.failureRate,
    averageFailureRate: span.rate.averageFailureRate,
  };
}
