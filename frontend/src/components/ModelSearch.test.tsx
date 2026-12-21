import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { SearchModel } from "@/lib/modelSearch";
import { ModelSearch } from "./ModelSearch";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

beforeEach(() => {
  push.mockClear();
});

afterEach(() => {
  cleanup();
});

const ageBands = [
  { failureRate: 0.05, averageFailureRate: 0.06 },
  { failureRate: 0.1, averageFailureRate: 0.12 },
];

const qashqai: SearchModel = {
  make: "Nissan",
  model: "Qashqai",
  makeSlug: "nissan",
  modelSlug: "qashqai",
  inspectionResults: 20692,
  ageBands,
};

const qashqaiPlusTwo: SearchModel = {
  make: "Nissan",
  model: "Qashqai+2",
  makeSlug: "nissan",
  modelSlug: "qashqai-2",
  inspectionResults: 1454,
  ageBands,
};

const passat: SearchModel = {
  make: "Volkswagen",
  model: "Passat",
  makeSlug: "volkswagen",
  modelSlug: "passat",
  inspectionResults: 135742,
  ageBands,
};

const models = [passat, qashqai, qashqaiPlusTwo];

function typeInto(text: string) {
  const input = screen.getByRole("combobox", { name: "Search for a car model" });
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: text } });
  return input;
}

test("shows no results before anything is typed", () => {
  render(<ModelSearch models={models} />);

  const input = screen.getByRole("combobox", { name: "Search for a car model" });
  expect(input.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByRole("listbox")).toBeNull();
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
});

test("closes the results on Escape", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("passat");
  fireEvent.keyDown(input, { key: "Escape" });

  expect(screen.queryByRole("listbox")).toBeNull();
});

test("says when no model matches", () => {
  render(<ModelSearch models={models} />);

  const input = typeInto("xyz");
  fireEvent.keyDown(input, { key: "Enter" });

  const message = screen.getByText("No model with enough inspections matches “xyz”.");
  expect(message).toBeDefined();
  expect(push).not.toHaveBeenCalled();
});

test("links each result to its model page", () => {
  render(<ModelSearch models={models} />);

  typeInto("passat");

  const link = screen.getByRole("link", { name: /Passat/ });
  expect(link.getAttribute("href")).toBe("/models/volkswagen/passat");
});
