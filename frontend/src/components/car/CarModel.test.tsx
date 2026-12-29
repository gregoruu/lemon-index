import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { showCar } from "@/lib/car/carView";
import { CarModel } from "./CarModel";

vi.mock("@/lib/car/carView", () => ({ showCar: vi.fn() }));

const removeCar = vi.fn();

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  removeCar.mockReset();
  vi.mocked(showCar).mockReset().mockReturnValue(removeCar);
});

test("shows the body shape with the fault group and removes it afterwards", async () => {
  const { unmount } = render(<CarModel shape="suv" groupCode="1" />);

  expect(screen.getByRole("img", { name: "Drawing of a car, highlighted: Brakes" })).toBeDefined();
  await waitFor(() => expect(showCar).toHaveBeenCalledOnce());
  expect(showCar).toHaveBeenCalledWith(
    expect.objectContaining({ shape: "suv", groupCode: "1", turns: false }),
  );

  unmount();
  expect(removeCar).toHaveBeenCalledOnce();
});

test("leaves the car out when the browser cannot draw it", async () => {
  vi.mocked(showCar).mockImplementation(() => {
    throw new Error("No WebGL");
  });

  render(<CarModel shape="van" groupCode="1" />);

  await waitFor(() => expect(screen.queryByRole("img")).toBeNull());
});
