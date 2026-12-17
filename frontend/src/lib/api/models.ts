import { createApiClient } from "./client";
import type { components } from "./schema";

export type ModelFailureRates = components["schemas"]["ModelFailureRates"];
export type AgeBandFailureRate = components["schemas"]["AgeBandFailureRate"];
export type OverallComparison = components["schemas"]["OverallComparison"];
export type FaultGroup = components["schemas"]["FaultGroup"];
export type FaultSubgroup = components["schemas"]["FaultSubgroup"];

export async function getModelFailureRates(
  makeSlug: string,
  modelSlug: string,
): Promise<ModelFailureRates | null> {
  const client = createApiClient();
  const { data, response } = await client.GET("/api/models/{makeSlug}/{modelSlug}", {
    params: { path: { makeSlug, modelSlug } },
  });
  if (response.status === 404) {
    return null;
  }
  if (!data) {
    throw new Error(`Reading failure rates failed with status ${response.status}`);
  }
  return data;
}
