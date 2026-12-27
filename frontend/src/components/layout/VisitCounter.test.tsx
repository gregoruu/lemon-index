import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { VisitCounter } from "./VisitCounter";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

test("does not count visits without a token", () => {
  vi.stubEnv("NEXT_PUBLIC_ANALYTICS_TOKEN", "");

  render(<VisitCounter />);

  expect(document.querySelector("script[data-cf-beacon]")).toBeNull();
});

test("counts visits when the build has a token", () => {
  vi.stubEnv("NEXT_PUBLIC_ANALYTICS_TOKEN", "test-token");

  render(<VisitCounter />);

  const script = document.querySelector<HTMLScriptElement>("script[data-cf-beacon]");
  expect(script?.dataset.cfBeacon).toBe('{"token":"test-token"}');
});
