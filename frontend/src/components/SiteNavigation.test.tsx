import { cleanup, render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { afterEach, expect, test, vi } from "vitest";
import { SiteNavigation } from "./SiteNavigation";

vi.mock("next/navigation");

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("links the site name to the home page", () => {
  vi.mocked(usePathname).mockReturnValue("/models/bmw/3-series");
  render(<SiteNavigation />);

  const home = screen.getByRole("link", { name: "Lemon Index" });
  expect(home.getAttribute("href")).toBe("/");
});

test("links to the methodology page", () => {
  vi.mocked(usePathname).mockReturnValue("/");
  render(<SiteNavigation />);

  const methodology = screen.getByRole("link", { name: "Methodology" });
  expect(methodology.getAttribute("href")).toBe("/methodology");
});

test("marks the methodology link as current on the methodology page", () => {
  vi.mocked(usePathname).mockReturnValue("/methodology");
  render(<SiteNavigation />);

  const current = screen.getByRole("link", { current: "page" });
  expect(current.textContent).toBe("Methodology");
});

test("marks no link as current on a model page", () => {
  vi.mocked(usePathname).mockReturnValue("/models/bmw/3-series");
  render(<SiteNavigation />);

  const current = screen.queryByRole("link", { current: "page" });
  expect(current).toBeNull();
});

test("links to the comparison before the methodology", () => {
  vi.mocked(usePathname).mockReturnValue("/compare");
  render(<SiteNavigation />);

  const links = screen.getAllByRole("link");
  const names = links.map((link) => link.textContent);
  expect(names).toEqual(["Lemon Index", "Compare", "Methodology"]);
  const current = screen.getByRole("link", { current: "page" });
  expect(current.getAttribute("href")).toBe("/compare");
});

test("takes the car of a model or generation page to the comparison", () => {
  vi.mocked(usePathname).mockReturnValue("/models/bmw/3-series/e90");
  render(<SiteNavigation />);

  const compare = screen.getByRole("link", { name: "Compare" });
  expect(compare.getAttribute("href")).toBe("/compare?cars=bmw/3-series/e90");
});

test("opens an empty comparison from a make page", () => {
  vi.mocked(usePathname).mockReturnValue("/models/bmw");
  render(<SiteNavigation />);

  const compare = screen.getByRole("link", { name: "Compare" });
  expect(compare.getAttribute("href")).toBe("/compare");
});

test("has a search on every page but the home page", () => {
  vi.mocked(usePathname).mockReturnValue("/");
  const { rerender } = render(<SiteNavigation />);
  expect(screen.queryByRole("combobox")).toBeNull();

  vi.mocked(usePathname).mockReturnValue("/methodology");
  rerender(<SiteNavigation />);

  const search = screen.getByRole("combobox", { name: "Search for a make, model or generation" });
  expect(search).toBeTruthy();
});
