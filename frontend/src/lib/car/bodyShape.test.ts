import { expect, test } from "vitest";
import { bodyShapeOf } from "./bodyShape";

test("knows the body shape of a model", () => {
  expect(bodyShapeOf("bmw", "3-series")).toBe("sedan");
  expect(bodyShapeOf("volkswagen", "passat")).toBe("estate");
  expect(bodyShapeOf("toyota", "rav4")).toBe("suv");
  expect(bodyShapeOf("volkswagen", "transporter")).toBe("van");
  expect(bodyShapeOf("volkswagen", "golf")).toBe("hatchback");
});

test("draws an unlisted model as a hatchback", () => {
  expect(bodyShapeOf("skoda", "new-model")).toBe("hatchback");
  expect(bodyShapeOf("new-make", "new-model")).toBe("hatchback");
  expect(bodyShapeOf("constructor", "name")).toBe("hatchback");
});
