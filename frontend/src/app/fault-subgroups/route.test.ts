import { NextRequest } from "next/server";
import { afterEach, expect, test, vi } from "vitest";
import { GET } from "./route";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("reads the subgroups of a generation", async () => {
  const fetchApi = stubApi();

  const response = await GET(requestFor("bmw/3-series/e90", "4"));

  expect(response.status).toBe(200);
  const [apiRequest] = fetchApi.mock.calls[0];
  expect(apiRequest.url).toBe("http://localhost:8080/api/models/bmw/3-series/e90/faults/4");
});

test("refuses a car address that is not made of slugs", async () => {
  const fetchApi = stubApi();

  const responses = await Promise.all([
    GET(requestFor("./bmw/3-series", "4")),
    GET(requestFor("bmw\0/3-series", "4")),
    GET(requestFor("bmw", "4")),
    GET(requestFor("bmw/3-series/e90/faults", "4")),
  ]);

  expect(responses.map((response) => response.status)).toEqual([404, 404, 404, 404]);
  expect(fetchApi).not.toHaveBeenCalled();
});

test("refuses an unknown fault group", async () => {
  const fetchApi = stubApi();

  const response = await GET(requestFor("bmw/3-series", "a/b"));

  expect(response.status).toBe(404);
  expect(fetchApi).not.toHaveBeenCalled();
});

function stubApi() {
  const fetchApi = vi.fn<(request: Request) => Promise<Response>>(async () => Response.json([]));
  vi.stubGlobal("fetch", fetchApi);
  return fetchApi;
}

function requestFor(car: string, group: string) {
  const query = new URLSearchParams({ car, group });
  return new NextRequest(`http://localhost:3000/fault-subgroups?${query}`);
}
