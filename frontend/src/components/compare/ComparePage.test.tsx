import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Car, CompareModel } from "@/lib/compare/compare";
import type { YearSpan } from "@/lib/model/registrationYears";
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
  Element.prototype.scrollIntoView = () => {};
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
  vi.useRealTimers();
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
    generations: [],
  };
}

function singleYear(year: number): YearSpan {
  const rate = {
    fromYear: year,
    toYear: year,
    vehicles: 2598,
    failedVehicles: 83,
    failureRate: 0.032,
    lower: 0.026,
    upper: 0.04,
    averageFailureRate: 0.034,
    comparison: "ABOUT_AVERAGE" as const,
  };
  return { from: year, to: year, label: `${year}`, rate };
}

function car(key: string, make: string, name: string, years = [2018]): Car {
  return {
    key,
    make,
    model: name,
    spans: years.map(singleYear),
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

test("offers one search without cars", () => {
  render(<ComparePage models={models} cars={[]} />);

  const searches = screen.getAllByRole("combobox", { name: "Add a car" });
  expect(searches).toHaveLength(1);
  const copyLink = screen.getByRole<HTMLButtonElement>("button", { name: "Copy link" });
  expect(copyLink.disabled).toBe(true);
  expect(screen.getByText("Add a car to see how often it fails.")).toBeTruthy();
  expect(screen.queryByRole("table")).toBeNull();
  expect(screen.queryByRole("heading", { name: "Why cars fail" })).toBeNull();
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

test("adds a car with the search and stays in the search", () => {
  render(<ComparePage models={models} cars={[passat]} />);

  const [search] = screen.getAllByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "bmw 5" } });
  fireEvent.keyDown(search, { key: "Enter" });

  expect(push).toHaveBeenCalledWith("/compare?cars=volkswagen/passat,bmw/5-series", {
    scroll: false,
  });
  expect(screen.getByRole("button", { name: "BMW 5 Series" })).toBeTruthy();
  const nextSearch = screen.getByRole<HTMLInputElement>("combobox", { name: "Add a car" });
  expect(document.activeElement).toBe(nextSearch);
  expect(nextSearch.value).toBe("");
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

test("keeps the marks of the other cars when one is removed", () => {
  const { rerender } = render(<ComparePage models={models} cars={[passat, fiveSeries, avensis]} />);

  fireEvent.click(screen.getByRole("button", { name: "Remove BMW 5 Series" }));
  rerender(<ComparePage models={models} cars={[passat, avensis]} />);

  expect(push).toHaveBeenCalledWith("/compare?cars=volkswagen/passat,toyota/avensis", {
    scroll: false,
  });
  const avensisMark = screen
    .getByRole("button", { name: "Toyota Avensis" })
    .querySelector("svg path");
  expect(avensisMark?.getAttribute("fill")).toBe("var(--color-chart-third-model)");
  const search = screen.getByRole("combobox", { name: "Add a car" });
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

test("marks the average of a car with one year", () => {
  const { container } = render(<ComparePage models={models} cars={[passat]} />);

  const averages = container.querySelectorAll(".lone-average");
  expect(averages).toHaveLength(1);
  const left = Number(averages[0].getAttribute("x1"));
  const right = Number(averages[0].getAttribute("x2"));
  expect(right - left).toBe(32);
});

test("marks no separate average on a continuous average line", () => {
  const twoYears = car("volkswagen/passat", "Volkswagen", "Passat", [2017, 2018]);
  const { container } = render(<ComparePage models={models} cars={[twoYears]} />);

  expect(container.querySelectorAll(".lone-average")).toHaveLength(0);
});

test("keeps only the average line of the pinned car", () => {
  const { container } = render(<ComparePage models={models} cars={[passat, avensis]} />);
  expect(container.querySelectorAll(".average-line")).toHaveLength(2);

  const pin = screen.getByRole("button", { name: "Toyota Avensis" });
  fireEvent.click(pin);

  expect(pin.getAttribute("aria-pressed")).toBe("true");
  expect(container.querySelectorAll(".average-line")).toHaveLength(1);
});

test("lists the numbers of each year and marks the missing ones", () => {
  const olderAvensis = car("toyota/avensis", "Toyota", "Avensis", [2006]);
  render(<ComparePage models={models} cars={[passat, olderAvensis]} />);

  const youngest = screen.getByRole("row", { name: /^2018/ });
  expect(youngest.textContent).toContain("3.2%");
  expect(youngest.textContent).toContain("2.6–4.0%");
  expect(youngest.textContent).toContain("3.4%, 2,598 results");
  const oldest = screen.getByRole("row", { name: /^2006/ });
  expect(oldest.textContent).toMatch(/^2006–3\.2%/);
  expect(screen.getByText("– fewer than 100 inspection results")).toBeTruthy();
});

test("shows more years of the numbers ten at a time", () => {
  const years = Array.from({ length: 25 }, (_, index) => 1997 + index);
  const longSoldPassat = car("volkswagen/passat", "Volkswagen", "Passat", years);
  render(<ComparePage models={models} cars={[longSoldPassat]} />);
  expect(screen.getAllByRole("rowheader")).toHaveLength(10);

  const showMore = screen.getByRole("button", { name: "Show more years" });
  fireEvent.click(showMore);
  expect(screen.getAllByRole("rowheader")).toHaveLength(20);

  fireEvent.click(showMore);
  expect(screen.getAllByRole("rowheader")).toHaveLength(25);
  expect(screen.queryByRole("button", { name: "Show more years" })).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Show less" }));
  expect(screen.getAllByRole("rowheader")).toHaveLength(10);
});

test("links each car to its model page", () => {
  render(<ComparePage models={models} cars={[passat]} />);

  const links = screen.getAllByRole("link");
  const cardLink = screen.getByRole("link", { name: "Model page of the Volkswagen Passat" });
  expect(links).toHaveLength(1);
  expect(cardLink.getAttribute("href")).toBe("/models/volkswagen/passat");
});

test("compares the fault shares of the cars with their average cars", () => {
  const { container } = render(<ComparePage models={models} cars={[passat, avensis]} />);

  const group = container.querySelector<HTMLElement>(".compared-fault-group");
  const shares = within(group!).getAllByRole("listitem");
  const texts = shares.map((share) => share.textContent);
  expect(group?.textContent).toContain("Brakes");
  expect(texts).toEqual(["Volkswagen Passat7.6% vs 7.9%", "Toyota Avensis7.6% vs 7.9%"]);
});

test("offers no search with five cars and focuses the last one", () => {
  const golf = car("volkswagen/golf", "Volkswagen", "Golf");
  const superb = car("skoda/superb", "Škoda", "Superb");
  const allModels = [...models, model("Volkswagen", "Golf", "volkswagen", "golf")];
  render(<ComparePage models={allModels} cars={[passat, fiveSeries, golf, superb]} />);

  const search = screen.getByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "avensis" } });
  fireEvent.keyDown(search, { key: "Enter" });

  expect(screen.queryByRole("combobox")).toBeNull();
  const fifth = screen.getByRole("button", { name: "Toyota Avensis" });
  expect(document.activeElement).toBe(fifth);
});

test("clears the pin when the pinned car is removed", () => {
  const { container, rerender } = render(
    <ComparePage models={models} cars={[passat, fiveSeries, avensis]} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "BMW 5 Series" }));
  fireEvent.click(screen.getByRole("button", { name: "Remove BMW 5 Series" }));

  rerender(<ComparePage models={models} cars={[passat, fiveSeries, avensis]} />);

  const returned = screen.getByRole("button", { name: "BMW 5 Series" });
  expect(returned.getAttribute("aria-pressed")).toBe("false");
  expect(container.querySelectorAll(".average-line")).toHaveLength(3);
});

test("highlights a car under the mouse", () => {
  const { container } = render(<ComparePage models={models} cars={[passat, avensis]} />);

  const chosen = screen.getByRole("button", { name: "Toyota Avensis" }).parentElement;
  fireEvent.pointerEnter(chosen!, { pointerType: "mouse" });
  expect(container.querySelectorAll(".average-line")).toHaveLength(1);

  fireEvent.pointerLeave(chosen!, { pointerType: "mouse" });
  expect(container.querySelectorAll(".average-line")).toHaveLength(2);
});

test("removes the highlight with a second tap on a touch screen", () => {
  const { container } = render(<ComparePage models={models} cars={[passat, avensis]} />);

  const pin = screen.getByRole("button", { name: "Toyota Avensis" });
  fireEvent.pointerEnter(pin.parentElement!, { pointerType: "touch" });
  fireEvent.click(pin);
  expect(container.querySelectorAll(".average-line")).toHaveLength(1);

  fireEvent.click(pin);
  expect(container.querySelectorAll(".average-line")).toHaveLength(2);
});

test("resets the places when new data comes without the picked car", () => {
  const { rerender } = render(<ComparePage models={models} cars={[]} />);
  const [search] = screen.getAllByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "avensis" } });
  fireEvent.keyDown(search, { key: "Enter" });
  expect(screen.getByRole("button", { name: "Remove Toyota Avensis" })).toBeTruthy();

  rerender(<ComparePage models={models} cars={[]} />);

  expect(screen.queryByRole("button", { name: "Remove Toyota Avensis" })).toBeNull();
  expect(screen.queryByRole("table")).toBeNull();
});

test("names the cars and the average car in the key of the faults", () => {
  const { container } = render(<ComparePage models={models} cars={[passat, avensis]} />);

  const key = container.querySelector<HTMLElement>(".fault-key");
  const items = within(key!).getAllByRole("listitem");
  const texts = items.map((item) => item.textContent);
  expect(texts).toEqual(["Volkswagen Passat", "Toyota Avensis", "Average car of the same age"]);
});

test("explains the range in the caption of the numbers", () => {
  render(<ComparePage models={models} cars={[passat]} />);

  const table = screen.getByRole("table", {
    name: "Failed the inspection, with the 95% confidence interval as a range. The average car was first registered in the same years.",
  });
  expect(table).toBeTruthy();
});

test("says when the browser refuses to copy", async () => {
  const writeText = vi.fn().mockRejectedValue(new Error("Not allowed"));
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<ComparePage models={models} cars={[passat]} />);

  fireEvent.click(screen.getByRole("button", { name: "Copy link" }));

  const message = await screen.findByText("Could not copy the link.");
  expect(message.getAttribute("role")).toBe("status");
});

test("says when the browser has no clipboard", async () => {
  vi.stubGlobal("navigator", {});
  render(<ComparePage models={models} cars={[passat]} />);

  fireEvent.click(screen.getByRole("button", { name: "Copy link" }));

  const message = await screen.findByText("Could not copy the link.");
  expect(message).toBeTruthy();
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

const threeSeries: CompareModel = {
  ...model("BMW", "3 Series", "bmw", "3-series"),
  generations: [
    { code: "E46", slug: "e46", fromYear: 1998, toYear: 2004 },
    { code: "E90", slug: "e90", fromYear: 2005, toYear: 2011 },
  ],
};
const allYears = car("bmw/3-series", "BMW", "3 Series");
const e90: Car = { ...allYears, key: "bmw/3-series/e90", generationCode: "E90" };

test("adds a generation found by its code", () => {
  render(<ComparePage models={[...models, threeSeries]} cars={[allYears]} />);

  const search = screen.getByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "e90" } });
  const results = screen.getByRole("listbox", { name: "Search results" });
  expect(within(results).getByRole("option").textContent).toBe("BMW 3 Series E902005–2011");
  fireEvent.keyDown(search, { key: "Enter" });

  expect(push).toHaveBeenCalledWith("/compare?cars=bmw/3-series,bmw/3-series/e90", {
    scroll: false,
  });
  expect(screen.getByRole("button", { name: "BMW 3 Series E90" })).toBeTruthy();
});

test("offers the generations of a chosen model with all years first", () => {
  render(<ComparePage models={[threeSeries]} cars={[allYears]} />);

  const select = screen.getByRole<HTMLSelectElement>("combobox", {
    name: "Generation of car 1, BMW 3 Series",
  });
  const options = Array.from(select.options, (option) => option.textContent);
  expect(options).toEqual(["All years", "E90 2005–2011", "E46 1998–2004"]);
  expect(select.selectedOptions[0].textContent).toBe("All years");
});

test("offers no generations for a model without them", () => {
  render(<ComparePage models={models} cars={[passat]} />);

  const select = screen.queryByRole("combobox", { name: /^Generation/ });
  expect(select).toBeNull();
});

test("switches a card to a generation and keeps its numbers, pin and focus meanwhile", () => {
  vi.useFakeTimers();
  const { container, rerender } = render(
    <ComparePage models={[...models, threeSeries]} cars={[allYears, passat]} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "BMW 3 Series" }));
  const select = screen.getByRole("combobox", { name: "Generation of car 1, BMW 3 Series" });
  select.focus();
  fireEvent.change(select, { target: { value: "bmw/3-series/e90" } });
  act(() => vi.advanceTimersByTime(300));

  expect(container.querySelectorAll(".average-line")).toHaveLength(1);
  expect(push).toHaveBeenCalledWith("/compare?cars=bmw/3-series/e90,volkswagen/passat", {
    scroll: false,
  });
  expect(screen.getAllByRole("columnheader")).toHaveLength(3);
  expect(document.activeElement).toBe(select);

  rerender(<ComparePage models={[...models, threeSeries]} cars={[e90, passat]} />);

  const card = screen.getByRole("button", { name: "BMW 3 Series E90" });
  expect(card.getAttribute("aria-pressed")).toBe("true");
  const link = screen.getByRole("link", { name: "Model page of the BMW 3 Series E90" });
  expect(link.getAttribute("href")).toBe("/models/bmw/3-series/e90");
});

test("does not offer a generation that is already on another card", () => {
  render(<ComparePage models={[threeSeries]} cars={[allYears, e90]} />);

  const first = screen.getByRole<HTMLSelectElement>("combobox", {
    name: "Generation of car 1, BMW 3 Series",
  });
  const second = screen.getByRole<HTMLSelectElement>("combobox", {
    name: "Generation of car 2, BMW 3 Series",
  });
  const disabledInFirst = Array.from(first.options, (option) => option.disabled);
  const disabledInSecond = Array.from(second.options, (option) => option.disabled);
  expect(disabledInFirst).toEqual([false, true, false]);
  expect(disabledInSecond).toEqual([true, false, false]);
});

function switchFirstCar(key: string) {
  const select = screen.getByRole("combobox", { name: "Generation of car 1, BMW 3 Series" });
  fireEvent.change(select, { target: { value: key } });
}

function tableCars() {
  const headers = screen.getAllByRole("columnheader").slice(1);
  return headers.map((header) => header.querySelector(".car-name")?.textContent);
}

test("makes one navigation of quick switches", () => {
  vi.useFakeTimers();
  render(<ComparePage models={[threeSeries]} cars={[allYears]} />);

  switchFirstCar("bmw/3-series/e46");
  act(() => vi.advanceTimersByTime(200));
  switchFirstCar("bmw/3-series/e90");
  act(() => vi.advanceTimersByTime(299));
  expect(push).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));

  expect(push).toHaveBeenCalledTimes(1);
  expect(push).toHaveBeenCalledWith("/compare?cars=bmw/3-series/e90", { scroll: false });
});

test("navigates nowhere when quick switches end where they began", () => {
  vi.useFakeTimers();
  render(<ComparePage models={[threeSeries]} cars={[allYears]} />);

  switchFirstCar("bmw/3-series/e46");
  switchFirstCar("bmw/3-series");
  act(() => vi.advanceTimersByTime(300));

  expect(push).not.toHaveBeenCalled();
});

test("keeps the old numbers through two switches without new data", () => {
  vi.useFakeTimers();
  render(<ComparePage models={[threeSeries]} cars={[allYears]} />);

  switchFirstCar("bmw/3-series/e46");
  act(() => vi.advanceTimersByTime(300));
  switchFirstCar("bmw/3-series/e90");
  act(() => vi.advanceTimersByTime(300));

  expect(push).toHaveBeenCalledTimes(2);
  expect(tableCars()).toEqual(["BMW 3 Series"]);
});

test("keeps the numbers and the last switch when data of an earlier switch arrives", () => {
  vi.useFakeTimers();
  const e46: Car = { ...allYears, key: "bmw/3-series/e46", generationCode: "E46" };
  const { rerender } = render(<ComparePage models={[threeSeries]} cars={[allYears]} />);
  switchFirstCar("bmw/3-series/e46");
  act(() => vi.advanceTimersByTime(300));
  switchFirstCar("bmw/3-series/e90");

  rerender(<ComparePage models={[threeSeries]} cars={[e46]} />);

  expect(screen.getByRole("button", { name: "BMW 3 Series E90" })).toBeTruthy();
  expect(tableCars()).toHaveLength(1);
  act(() => vi.advanceTimersByTime(300));
  expect(push).toHaveBeenLastCalledWith("/compare?cars=bmw/3-series/e90", { scroll: false });
});

test("keeps the old numbers when a car is added right after a switch", () => {
  vi.useFakeTimers();
  render(<ComparePage models={[...models, threeSeries]} cars={[allYears]} />);

  switchFirstCar("bmw/3-series/e90");
  const search = screen.getByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "avensis" } });
  fireEvent.keyDown(search, { key: "Enter" });
  act(() => vi.advanceTimersByTime(300));

  expect(tableCars()).toEqual(["BMW 3 Series"]);
  expect(push).toHaveBeenCalledTimes(1);
  expect(push).toHaveBeenCalledWith("/compare?cars=bmw/3-series/e90,toyota/avensis", {
    scroll: false,
  });
});

test("shows a switched card as loading when its old car is added again", () => {
  render(<ComparePage models={[threeSeries]} cars={[allYears]} />);

  switchFirstCar("bmw/3-series/e90");
  const search = screen.getByRole("combobox", { name: "Add a car" });
  fireEvent.focus(search);
  fireEvent.change(search, { target: { value: "3 series" } });
  fireEvent.keyDown(search, { key: "Enter" });

  const switched = screen.getByRole("button", { name: "BMW 3 Series E90" }).parentElement;
  const added = screen.getByRole("button", { name: "BMW 3 Series" }).parentElement;
  expect(switched?.getAttribute("aria-busy")).toBe("true");
  expect(added?.getAttribute("aria-busy")).toBe("false");
  expect(tableCars()).toEqual(["BMW 3 Series"]);
});

test("cancels a waiting switch when the user goes back", () => {
  vi.useFakeTimers();
  const { rerender } = render(
    <ComparePage models={[...models, threeSeries]} cars={[allYears]} />,
  );

  switchFirstCar("bmw/3-series/e90");
  fireEvent.popState(window);
  act(() => vi.advanceTimersByTime(300));
  expect(push).not.toHaveBeenCalled();

  rerender(<ComparePage models={[...models, threeSeries]} cars={[passat]} />);
  expect(screen.getByRole("button", { name: "Volkswagen Passat" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "BMW 3 Series E90" })).toBeNull();
});

test("cancels a waiting switch when data of another address arrives", () => {
  vi.useFakeTimers();
  const { rerender } = render(
    <ComparePage models={[...models, threeSeries]} cars={[allYears]} />,
  );

  switchFirstCar("bmw/3-series/e90");
  rerender(<ComparePage models={[...models, threeSeries]} cars={[passat]} />);
  act(() => vi.advanceTimersByTime(300));

  expect(push).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Volkswagen Passat" })).toBeTruthy();
});

test("does not navigate after the page is left", () => {
  vi.useFakeTimers();
  const { unmount } = render(<ComparePage models={[threeSeries]} cars={[allYears]} />);

  switchFirstCar("bmw/3-series/e90");
  unmount();
  vi.advanceTimersByTime(300);

  expect(push).not.toHaveBeenCalled();
});

test("pins the switched car by its old line", () => {
  const lineGeometry = { getTotalLength: () => 0, getPointAtLength: () => ({ x: 0, y: 0 }) };
  Object.assign(SVGElement.prototype, lineGeometry);
  const { container } = render(
    <ComparePage models={[...models, threeSeries]} cars={[allYears, passat]} />,
  );

  switchFirstCar("bmw/3-series/e90");
  const [oldLine] = container.querySelectorAll(".line-targets path");
  fireEvent.click(oldLine);

  const card = screen.getByRole("button", { name: "BMW 3 Series E90" });
  expect(card.getAttribute("aria-pressed")).toBe("true");
  expect(container.querySelectorAll(".average-line")).toHaveLength(1);
});

test("says when no chosen car has results", () => {
  const withoutResults: Car = { ...e90, spans: [], faultGroups: [] };
  render(<ComparePage models={[threeSeries]} cars={[withoutResults]} />);

  const message = "Fewer than 100 inspection results, so there is nothing to show yet.";
  expect(screen.getByText(message)).toBeTruthy();
  expect(screen.queryByRole("table")).toBeNull();
  expect(screen.queryByRole("heading", { name: "Why cars fail" })).toBeNull();
});
