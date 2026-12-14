import { afterEach, expect, test, vi } from "vitest";
import { createApiClient } from "./client";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("refuses to create a client without API_BASE_URL", () => {
  vi.stubEnv("API_BASE_URL", undefined);

  expect(() => createApiClient()).toThrow("API_BASE_URL is not set");
});
