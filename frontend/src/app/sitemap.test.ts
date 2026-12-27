import { afterEach, expect, test, vi } from "vitest";
import sitemap from "./sitemap";

vi.mock("next/server", () => ({ connection: async () => undefined }));

afterEach(() => {
  vi.unstubAllGlobals();
});

test("lists every make once, with all its models and generations", async () => {
  const e90 = { code: "E90", slug: "e90", fromYear: 2005, toYear: 2011 };
  const models = [
    { makeSlug: "bmw", modelSlug: "3-series", generations: [e90] },
    { makeSlug: "bmw", modelSlug: "x5", generations: [] },
  ];
  vi.stubGlobal("fetch", async () => Response.json(models));

  const pages = await sitemap();

  const paths = pages.map(({ url }) => new URL(url).pathname);
  expect(paths).toEqual([
    "/",
    "/compare",
    "/methodology",
    "/models/bmw",
    "/models/bmw/3-series",
    "/models/bmw/3-series/e90",
    "/models/bmw/x5",
  ]);
});
