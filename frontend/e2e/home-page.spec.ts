import { expect, test } from "@playwright/test";

test("searches for a model and opens its page", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Lemon Index");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Lemon Index");
  const description = page.getByText(
    "How often does your car fail the periodic inspection compared with the average car of the same age?",
    { exact: true },
  );
  await expect(description).toBeVisible();
  const search = page.getByRole("combobox", { name: "Search for a car model" });
  await search.fill("corolla");
  const firstResult = page.getByRole("option").first();
  await expect(firstResult).toContainText("Toyota Corolla Verso");
  await search.press("Enter");

  await expect(page).toHaveURL("/models/toyota/corolla-verso");
  const modelHeading = page.getByRole("heading", { level: 1 });
  await expect(modelHeading).toHaveText("Toyota Corolla Verso");
});

test("says when no model matches", async ({ page }) => {
  await page.goto("/");

  const search = page.getByRole("combobox", { name: "Search for a car model" });
  await search.fill("xyz");

  const message = page.getByText("No model with enough inspections matches “xyz”.");
  await expect(message).toBeVisible();
});
