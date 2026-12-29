import { createApiClient } from "./client";
import type { components } from "./schema";

export type ModelFailureRates = components["schemas"]["ModelFailureRates"];
export type AgeBandFailureRate = components["schemas"]["AgeBandFailureRate"];
export type RegistrationYearFailureRate = components["schemas"]["RegistrationYearFailureRate"];
export type OverallComparison = components["schemas"]["OverallComparison"];
export type FaultGroup = components["schemas"]["FaultGroup"];
export type FaultSubgroup = components["schemas"]["FaultSubgroup"];
export type Generation = components["schemas"]["Generation"];
export type GenerationSummary = components["schemas"]["GenerationSummary"];
export type ModelSummary = components["schemas"]["ModelSummary"];
export type MakeModels = components["schemas"]["MakeModels"];
export type MakeModel = components["schemas"]["MakeModel"];
export type AverageCar = components["schemas"]["AverageCar"];
export type AgeFailureRate = components["schemas"]["AgeFailureRate"];

export async function getAverageCar(): Promise<AverageCar> {
  const client = createApiClient();
  const { data, response } = await client.GET("/api/average-car");
  if (!data) {
    throw new Error(`Reading the average car failed with status ${response.status}`);
  }
  return data;
}

export async function getModelList(): Promise<ModelSummary[]> {
  const client = createApiClient();
  const { data, response } = await client.GET("/api/models");
  if (!data) {
    throw new Error(`Reading the model list failed with status ${response.status}`);
  }
  return data;
}

export async function getMakeModels(makeSlug: string): Promise<MakeModels | null> {
  const client = createApiClient();
  const { data, response } = await client.GET("/api/makes/{makeSlug}", {
    params: { path: { makeSlug } },
  });
  return foundOrNull(data, response);
}

export async function getModelFailureRates(
  makeSlug: string,
  modelSlug: string,
): Promise<ModelFailureRates | null> {
  const client = createApiClient();
  const { data, response } = await client.GET("/api/models/{makeSlug}/{modelSlug}", {
    params: { path: { makeSlug, modelSlug } },
  });
  return foundOrNull(data, response);
}

export async function getGenerationFailureRates(
  makeSlug: string,
  modelSlug: string,
  generationSlug: string,
): Promise<ModelFailureRates | null> {
  const client = createApiClient();
  const { data, response } = await client.GET(
    "/api/models/{makeSlug}/{modelSlug}/{generationSlug}",
    {
      params: { path: { makeSlug, modelSlug, generationSlug } },
    },
  );
  return foundOrNull(data, response);
}

type CarSlugs = {
  makeSlug: string;
  modelSlug: string;
  generationSlug?: string;
};

export async function getFaultSubgroups(
  { makeSlug, modelSlug, generationSlug }: CarSlugs,
  groupCode: string,
): Promise<FaultSubgroup[] | null> {
  const client = createApiClient();
  if (!generationSlug) {
    const { data, response } = await client.GET(
      "/api/models/{makeSlug}/{modelSlug}/faults/{groupCode}",
      { params: { path: { makeSlug, modelSlug, groupCode } } },
    );
    return foundOrNull(data, response);
  }
  const { data, response } = await client.GET(
    "/api/models/{makeSlug}/{modelSlug}/{generationSlug}/faults/{groupCode}",
    { params: { path: { makeSlug, modelSlug, generationSlug, groupCode } } },
  );
  return foundOrNull(data, response);
}

function foundOrNull<Found>(data: Found | undefined, response: Response): Found | null {
  if (response.status === 404) {
    return null;
  }
  if (!data) {
    throw new Error(`Reading failure rates failed with status ${response.status}`);
  }
  return data;
}
