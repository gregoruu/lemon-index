import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useSearchModels } from "@/hooks/useSearchModels";
import type { SearchableModel } from "@/lib/search/homeSearch";
import { NavigationSearch } from "./NavigationSearch";

const push = vi.fn();
const fetchModels = vi.fn<typeof fetch>();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

const threeSeries: SearchableModel = {
  make: "BMW",
  model: "3 Series",
  makeSlug: "bmw",
  modelSlug: "3-series",
  generations: [{ code: "E90", slug: "e90", fromYear: 2005, toYear: 2011 }],
};

beforeEach(() => {
  push.mockClear();
  fetchModels.mockReset();
  vi.stubGlobal("fetch", fetchModels);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Search() {
  const searchModels = useSearchModels();
  return <NavigationSearch searchModels={searchModels} />;
}

function typeInto(text: string) {
  const search = screen.getByRole("combobox");
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: text } });
  return search;
}

test("loads the cars only when the search is used, and only once", async () => {
  fetchModels.mockResolvedValue(Response.json([threeSeries]));
  render(<Search />);
  expect(fetchModels).not.toHaveBeenCalled();

  const search = typeInto("bmw");
  await screen.findByRole("listbox");
  fireEvent.blur(search);
  fireEvent.focus(search);

  expect(fetchModels).toHaveBeenCalledTimes(1);
  expect(fetchModels).toHaveBeenCalledWith("/search-models");
});

test("finds makes, models and generations and opens the first with Enter", async () => {
  fetchModels.mockResolvedValue(Response.json([threeSeries]));
  render(<Search />);

  const search = typeInto("bmw");
  await screen.findByRole("listbox");
  const options = screen.getAllByRole("option").map((option) => option.textContent);
  expect(options).toEqual(["BMW1 model", "BMW 3 Series"]);

  fireEvent.change(search, { target: { value: "e90" } });
  expect(screen.getByRole("option").textContent).toBe("BMW 3 Series E902005–2011");
  fireEvent.keyDown(search, { key: "Enter" });

  expect(push).toHaveBeenCalledWith("/models/bmw/3-series/e90");
});

test("says nothing about missing cars while they are loading", () => {
  fetchModels.mockReturnValue(new Promise(() => {}));
  render(<Search />);

  typeInto("bmw");

  expect(screen.getByRole("status").textContent).toBe("");
});

test("says when the cars could not be loaded and tries again on the next focus", async () => {
  fetchModels.mockResolvedValueOnce(new Response(null, { status: 500 }));
  fetchModels.mockResolvedValueOnce(Response.json([threeSeries]));
  render(<Search />);

  const search = typeInto("bmw");
  await screen.findByText("Could not load the cars. Click the search again.");
  fireEvent.blur(search);
  fireEvent.focus(search);

  expect(await screen.findByRole("listbox")).toBeTruthy();
});
