import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Car, CompareModel } from "@/lib/compare";
import { ComparePage } from "./ComparePage";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

class ResizeObserverThatNeverFires {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  push.mockClear();
  vi.stubGlobal("ResizeObserver", ResizeObserverThatNeverFires);
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(500);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function model(make: string, name: string, makeSlug: string, modelSlug: string): CompareModel {
  return {
    make,
    model: name,
    makeSlug,
    modelSlug,
    inspectionResults: 72332,
    ageBands: [
      { failureRate: 0.05, averageFailureRate: 0.06 },
      { failureRate: 0.1, averageFailureRate: 0.12 },
    ],
    ageBandNames: ["4-5", "6-7"],
  };
}

function car(key: string, make: string, name: string): Car {
  return {
    key,
    make,
    model: name,
    ageBands: [
      {
        ageBand: "4-5",
        vehicles: 2598,
        failureRate: 0.032,
        lower: 0.026,
        upper: 0.04,
        averageFailureRate: 0.034,
      },
    ],
    faultGroups: [{ code: "1", share: 0.076, averageShare: 0.079 }],
  };
}

const models = [
  model("Volkswagen", "Passat", "volkswagen", "passat"),
  model("BMW", "5 Series", "bmw", "5-series"),
  model("Toyota", "Avensis", "toyota", "avensis"),
  model("Škoda", "Superb", "skoda", "superb"),
];
const passat = car("volkswagen/passat", "Volkswagen", "Passat");
const fiveSeries = car("bmw/5-series", "BMW", "5 Series");
const avensis = car("toyota/avensis", "Toyota", "Avensis");

test("offers three searches and examples without cars", () => {
  render(<ComparePage models={models} cars={[]} />);

  const searches = screen.getAllByRole("combobox", { name: "Add a car" });
  expect(searches).toHaveLength(3);
  const copyLink = screen.getByRole<HTMLButtonElement>("button", { name: "Copy link" });
  expect(copyLink.disabled).toBe(true);
  expect(screen.queryByRole("table")).toBeNull();
  expect(screen.queryByRole("heading", { name: "Why cars fail" })).toBeNull();
});

test("draws the line of every model without cars", () => {
  const { container } = render(<ComparePage models={models} cars={[]} />);

  const lines = container.querySelectorAll(".every-model path");
  expect(lines).toHaveLength(4);
});

test("puts an example into the address", () => {
  render(<ComparePage models={models} cars={[]} />);

  const example = screen.getByRole("button", {
    name: "Volkswagen Passat, Škoda Superb, Toyota Avensis",
  });
  fireEvent.click(example);

  expect(push).toHaveBeenCalledWith(
    "/compare?cars=volkswagen/passat,skoda/superb,toyota/avensis",
    { scroll: false },
  );
});

test("adds a car with the search and focuses it", () => {
  render(<ComparePage models={models} cars={[passat]} />);

  const [search] = screen.getAllByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "bmw 5" } });
  fireEvent.keyDown(search, { key: "Enter" });

  expect(push).toHaveBeenCalledWith("/compare?cars=volkswagen/passat,bmw/5-series", {
    scroll: false,
  });
  const added = screen.getByRole("button", { name: /^BMW 5 Series/ });
  expect(document.activeElement).toBe(added);
});

test("adds a car with a click", () => {
  render(<ComparePage models={models} cars={[]} />);

  const [search] = screen.getAllByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "avensis" } });
  fireEvent.click(screen.getByRole("option"));

  expect(push).toHaveBeenCalledWith("/compare?cars=toyota/avensis", { scroll: false });
});

test("does not offer a car that is already chosen", () => {
  render(<ComparePage models={models} cars={[passat]} />);

  const [search] = screen.getAllByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "passat" } });

  expect(screen.queryByRole("option")).toBeNull();
});

test("keeps the places of the other cars when one is removed", () => {
  const { rerender } = render(<ComparePage models={models} cars={[passat, fiveSeries, avensis]} />);

  fireEvent.click(screen.getByRole("button", { name: "Remove BMW 5 Series" }));
  rerender(<ComparePage models={models} cars={[passat, avensis]} />);

  expect(push).toHaveBeenCalledWith("/compare?cars=volkswagen/passat,toyota/avensis", {
    scroll: false,
  });
  const search = screen.getByRole("combobox", { name: "Add a car" });
  const removeAvensis = screen.getByRole("button", { name: "Remove Toyota Avensis" });
  const searchPosition = search.compareDocumentPosition(removeAvensis);
  expect(searchPosition).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(document.activeElement).toBe(search);
});

test("follows the address when it changes from outside", () => {
  const { rerender } = render(<ComparePage models={models} cars={[passat]} />);

  rerender(<ComparePage models={models} cars={[avensis]} />);

  expect(screen.getByRole("button", { name: "Remove Toyota Avensis" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Remove Volkswagen Passat" })).toBeNull();
});

test("shows the average line of the only car", () => {
  const { container } = render(<ComparePage models={models} cars={[passat]} />);

  expect(container.querySelectorAll(".average-line")).toHaveLength(1);
});

test("shows no average line for several cars until one is pinned", () => {
  const { container } = render(<ComparePage models={models} cars={[passat, avensis]} />);
  expect(container.querySelectorAll(".average-line")).toHaveLength(0);

  const pin = screen.getByRole("button", { name: /^Toyota Avensis/ });
  fireEvent.click(pin);

  expect(pin.getAttribute("aria-pressed")).toBe("true");
  expect(container.querySelectorAll(".average-line")).toHaveLength(1);
});

test("lists the numbers of each age and marks the missing ones", () => {
  render(<ComparePage models={models} cars={[passat]} />);

  const youngest = screen.getByRole("row", { name: /^4-5/ });
  expect(youngest.textContent).toContain("3.2%");
  expect(youngest.textContent).toContain("2.6–4.0%");
  expect(youngest.textContent).toContain("3.4%, 2,598 results");
  const oldest = screen.getByRole("row", { name: /^16\+/ });
  expect(oldest.textContent).toBe("16+–");
  expect(screen.getByText("– fewer than 100 inspection results")).toBeTruthy();
});

test("links each car to its model page", () => {
  render(<ComparePage models={models} cars={[passat]} />);

  const link = screen.getByRole("link", { name: "Volkswagen Passat" });
  expect(link.getAttribute("href")).toBe("/models/volkswagen/passat");
});

test("compares the fault shares of the cars with their average cars", () => {
  const { container } = render(<ComparePage models={models} cars={[passat, avensis]} />);

  const group = container.querySelector<HTMLElement>(".compared-fault-group");
  const shares = within(group!).getAllByRole("listitem");
  const texts = shares.map((share) => share.textContent);
  expect(group?.textContent).toContain("Brakes");
  expect(texts).toEqual(["Volkswagen Passat7.6% vs 7.9%", "Toyota Avensis7.6% vs 7.9%"]);
});

test("copies the address of the comparison", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<ComparePage models={models} cars={[passat]} />);

  fireEvent.click(screen.getByRole("button", { name: "Copy link" }));

  await screen.findByText("Copied");
  expect(writeText).toHaveBeenCalledWith(
    `${window.location.origin}/compare?cars=volkswagen/passat`,
  );
});
