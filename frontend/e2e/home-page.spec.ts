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
  const search = page.getByRole("combobox", { name: "Search for a make, model or generation" });
  await search.fill("qashqai");
  const firstResult = page.getByRole("option").first();
  await expect(firstResult).toContainText("Nissan Qashqai");
  await search.press("Enter");

  await expect(page).toHaveURL("/models/nissan/qashqai");
  const modelHeading = page.getByRole("heading", { level: 1 });
  await expect(modelHeading).toHaveText("Nissan Qashqai");
});

test("says when no model matches", async ({ page }) => {
  await page.goto("/");

  const search = page.getByRole("combobox", { name: "Search for a make, model or generation" });
  await search.fill("xyz");

  const message = page.getByText("Nothing with enough inspections matches “xyz”.");
  await expect(message).toBeVisible();
});

test("finds a make and opens its page", async ({ page }) => {
  await page.goto("/");

  const search = page.getByRole("combobox", { name: "Search for a make, model or generation" });
  await search.fill("toyota");
  const results = page.getByRole("option");
  await expect(results).toHaveCount(2);
  await expect(results.first()).toHaveText("Toyota1 model");
  await results.first().click();

  await expect(page).toHaveURL("/models/toyota");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Toyota");
});

test("finds a generation by its code and opens its page", async ({ page }) => {
  await page.goto("/");

  const search = page.getByRole("combobox", { name: "Search for a make, model or generation" });
  await search.fill("e90");
  const result = page.getByRole("option");
  await expect(result).toHaveText("BMW 3 Series E902005–2011");
  await search.press("Enter");

  await expect(page).toHaveURL("/models/bmw/3-series/e90");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("BMW 3 Series E90");
});

test("fits the search results on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");

  const search = page.getByRole("combobox", { name: "Search for a make, model or generation" });
  await search.fill("mitsubishi outlander 3rd gen");
  const result = page.getByRole("option");
  await expect(result).toHaveText("Mitsubishi Outlander 3rd gen2012–2021");
  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBe(320);
});

test("drives cars through the inspection and stops them with the button", async ({ page }) => {
  await page.goto("/");

  const result = page.getByRole("link", { name: /^Opel Astra, first registered 2002–2004/ });
  await expect(result).toContainText("25.0% failed");
  await expect(result).toContainText("Average car first registered in 2002–2004: 27.2%");
  const car = page.locator(".line-car").first();
  await expect(car).toBeAttached();

  await page.getByRole("button", { name: "Pause the cars" }).click();
  const stoppedAt = await car.getAttribute("style");
  await page.waitForTimeout(300);
  expect(await car.getAttribute("style")).toBe(stoppedAt);

  await page.getByRole("button", { name: "Start the cars" }).click();
  await expect(car).not.toHaveAttribute("style", stoppedAt ?? "");
});

test("keeps the cars still for people who prefer less motion", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.getByRole("button", { name: "Start the cars" })).toBeVisible();
  const car = page.locator(".line-car").first();
  await expect(car).toBeAttached();
  const place = await car.getAttribute("style");
  await page.waitForTimeout(300);
  expect(await car.getAttribute("style")).toBe(place);
  expect(errors).toEqual([]);
});

test("fits a narrow screen with the cars", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await expect(page.locator(".line-car").first()).toBeAttached();

  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBe(320);
});

test("shows on the arrow button that a car is being opened", async ({ page }) => {
  let releaseAnswer = () => {};
  const answerReleased = new Promise<void>((resolve) => {
    releaseAnswer = resolve;
  });
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Search for a make, model or generation" });
  await search.fill("niva");
  await page.route("**/models/lada/niva**", async (route) => {
    await answerReleased;
    await route.continue();
  });

  const open = page.getByRole("button", { name: "Open the result" });
  await open.click();

  await expect(open).toHaveAttribute("aria-busy", "true");
  releaseAnswer();
  await expect(page).toHaveURL("/models/lada/niva");
});
