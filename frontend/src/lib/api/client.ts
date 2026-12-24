import createClient from "openapi-fetch";
import type { paths } from "./schema";

export function createApiClient() {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) {
    throw new Error("API_BASE_URL is not set");
  }
  const oneHour = 3600;
  return createClient<paths>({
    baseUrl,
    fetch: (request) => fetch(request, { next: { revalidate: oneHour } }),
  });
}
