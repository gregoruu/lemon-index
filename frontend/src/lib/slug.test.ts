import { expect, test } from "vitest";
import { isSlug } from "./slug";

test("accepts lowercase words joined by hyphens", () => {
  const slug = isSlug("corolla-verso");

  expect(slug).toBe(true);
});

test("accepts digits", () => {
  const slug = isSlug("9-5");

  expect(slug).toBe(true);
});

test("rejects capital letters", () => {
  const slug = isSlug("COROLLA");

  expect(slug).toBe(false);
});

test("rejects a slash", () => {
  const slug = isSlug("transit/tourneo");

  expect(slug).toBe(false);
});

test("rejects a percent-encoded character", () => {
  const slug = isSlug("transit%2Ftourneo");

  expect(slug).toBe(false);
});

test("rejects a hyphen at the start", () => {
  const slug = isSlug("-arkana");

  expect(slug).toBe(false);
});

test("rejects two hyphens in a row", () => {
  const slug = isSlug("corolla--verso");

  expect(slug).toBe(false);
});

test("rejects an empty string", () => {
  const slug = isSlug("");

  expect(slug).toBe(false);
});
