import { createApiClient } from "./client";
import type { components } from "./schema";

export type ModelFailureRates = components["schemas"]["ModelFailureRates"];
export type AgeBandFailureRate = components["schemas"]["AgeBandFailureRate"];

export async function getModelFailureRates(
  make: string,
  model: string,
): Promise<ModelFailureRates | null> {
  const client = createApiClient();
  const { data, response } = await client.GET("/api/models/{make}/{model}", {
    params: { path: { make, model } },
  });
  if (response.status === 404) {
    return null;
  }
  if (!data) {
    throw new Error(`Reading failure rates failed with status ${response.status}`);
  }
  return data;
}
