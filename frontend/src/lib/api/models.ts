import type { components } from "./schema";

export type ModelFailureRates = components["schemas"]["ModelFailureRates"];
export type AgeBandFailureRate = components["schemas"]["AgeBandFailureRate"];

export async function getModelFailureRates(
  make: string,
  model: string,
): Promise<ModelFailureRates | null> {
  throw new Error("Not implemented");
}
