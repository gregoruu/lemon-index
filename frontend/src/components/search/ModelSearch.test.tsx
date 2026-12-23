import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { HomeSearchModel } from "@/lib/search/homeSearch";
import { ModelSearch } from "./ModelSearch";

const push = vi.fn();
const scrollIntoView = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

beforeEach(() => {
  push.mockClear();
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
  cleanup();
});

const ageBands = [
  { failureRate: 0.05, averageFailureRate: 0.06 },
  { failureRate: 0.1, averageFailureRate: 0.12 },
];

const qashqai: HomeSearchModel = {
  make: "Nissan",
  model: "Qashqai",
  makeSlug: "nissan",
  modelSlug: "qashqai",
  inspectionResults: 20692,
  ageBands,
  generations: [],
};

const qashqaiPlusTwo: HomeSearchModel = {
  make: "Nissan",
  model: "Qashqai+2",
  makeSlug: "nissan",
  modelSlug: "qashqai-2",
  inspectionResults: 1454,
  ageBands,
  generations: [],
};

const passat: HomeSearchModel = {
  make: "Volkswagen",
  model: "Passat",
  makeSlug: "volkswagen",
  modelSlug: "passat",
  inspectionResults: 135742,
  ageBands,
  generations: [],
};

const threeSeries: HomeSearchModel = {
  make: "BMW",
  model: "3 Series",
  makeSlug: "bmw",
  modelSlug: "3-series",
  inspectionResults: 60000,
  ageBands,
  generations: [
    { code: "E90", slug: "e90", fromYear: 2005, toYear: 2011 },
    { code: "G20", slug: "g20", fromYear: 2019 },
  ],
};

const models = [passat, threeSeries, qashqai, qashqaiPlusTwo];

function typeInto(text: string) {
  const input = screen.getByRole("combobox", { name: "Search for a make, model or generation" });
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: text } });
  return input;
}

test("shows no results before anything is typed", () => {
  render(<ModelSearch models={models} />);

  const input = screen.getByRole("combobox", { name: "Search for a make, model or generation" });
  expect(input.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByRole("listbox")).toBeNull();
});

test("searches for what was typed before the page became interactive", () => {
  const container = document.createElement("div");
  document.body.append(container);
  container.innerHTML = renderToString(<ModelSearch models={models} />);
  const input = container.querySelector("input");
  input!.value = "passat";

  render(<ModelSearch models={models} />, { container, hydrate: true });

  const option = screen.getByRole("option");
  expect(option.textContent).toContain("Volkswagen Passat");
});

test("lists the matching models with their inspection results", () => {
  render(<ModelSearch models={models} />);

  typeInto("qash");

  const options = screen.getAllByRole("option");
  const optionTexts = options.map((option) => option.textContent);
  expect(optionTexts).toEqual(["Nissan Qashqai20,692 inspection results", "Nissan Qashqai+21,454 inspection results"]);
});

test("opens the first result on Enter", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("qashqai");
  fireEvent.keyDown(input, { key: "Enter" });

  expect(push).toHaveBeenCalledWith("/models/nissan/qashqai");
});

test("moves to the next result with the down arrow", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("qashqai");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  fireEvent.keyDown(input, { key: "Enter" });

  expect(push).toHaveBeenCalledWith("/models/nissan/qashqai-2");
  const selected = screen.getByRole("option", { selected: true });
  expect(input.getAttribute("aria-activedescendant")).toBe(selected.id);
  expect(scrollIntoView.mock.contexts).toEqual([selected]);
});

test("closes the results on Escape", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("passat");
  fireEvent.keyDown(input, { key: "Escape" });

  expect(screen.queryByRole("listbox")).toBeNull();
});

test("does not open a closed result on Enter", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("passat");
  fireEvent.keyDown(input, { key: "Escape" });
  fireEvent.keyDown(input, { key: "Enter" });

  expect(push).not.toHaveBeenCalled();
});

test("reopens the results on the first result with the down arrow", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("qashqai");
  fireEvent.keyDown(input, { key: "Escape" });
  fireEvent.keyDown(input, { key: "ArrowDown" });

  const selected = screen.getByRole("option", { selected: true });
  expect(selected.textContent).toContain("Nissan Qashqai20,692");
});

test("draws a single age band as a point", () => {
  const audiEighty: HomeSearchModel = {
    make: "Audi",
    model: "80",
    makeSlug: "audi",
    modelSlug: "80",
    inspectionResults: 18247,
    ageBands: [{ failureRate: 0.3, averageFailureRate: 0.25 }],
    generations: [],
  };
  render(<ModelSearch models={[audiEighty]} />);

  typeInto("audi 80");

  const option = screen.getByRole("option");
  const points = option.querySelectorAll(".recharts-dot");
  expect(points).toHaveLength(2);
});

test("says when no model matches", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("xyz");
  fireEvent.keyDown(input, { key: "Enter" });

  const message = screen.getByRole("status");
  expect(message.textContent).toBe("Nothing with enough inspections matches “xyz”.");
  expect(input.getAttribute("aria-expanded")).toBe("false");
  expect(push).not.toHaveBeenCalled();
});

test("links each result to its model page", () => {
  render(<ModelSearch models={models} />);

  typeInto("passat");

  const link = screen.getByRole("link", { name: /Passat/ });
  expect(link.getAttribute("href")).toBe("/models/volkswagen/passat");
});

test("lists a make with its number of models and opens the make page", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("nissan");
  const [make] = screen.getAllByRole("option");
  expect(make.textContent).toBe("Nissan2 models");
  fireEvent.keyDown(input, { key: "Enter" });

  expect(push).toHaveBeenCalledWith("/models/nissan");
});

test("lists a generation with its years and opens the generation page", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("e90");
  const option = screen.getByRole("option");
  expect(option.textContent).toBe("BMW 3 Series E902005–2011");
  fireEvent.keyDown(input, { key: "Enter" });

  expect(push).toHaveBeenCalledWith("/models/bmw/3-series/e90");
});

test("draws a chart only for models", () => {
  render(<ModelSearch models={models} />);

  typeInto("bmw");

  const [make, model] = screen.getAllByRole("option");
  expect(make.querySelector("svg")).toBeNull();
  expect(model.querySelector("svg")).not.toBeNull();
});
