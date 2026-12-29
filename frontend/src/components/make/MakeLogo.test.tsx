import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { MakeLogo } from "./MakeLogo";

afterEach(() => {
  cleanup();
});

test("draws the logo of the make", () => {
  const { container } = render(<MakeLogo makeSlug="volvo" className="size-12" />);

  const logo = container.querySelector("svg path");
  expect(logo).toBeTruthy();
});

test("shows nothing when the make has no logo", () => {
  const { container } = render(<MakeLogo makeSlug="gaz" className="size-12" />);

  expect(container.innerHTML).toBe("");
});
