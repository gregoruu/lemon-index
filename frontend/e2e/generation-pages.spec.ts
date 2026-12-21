import { expect, test } from "@playwright/test";

test("offers all years and every generation below the chart of the model page", async ({ page }) => {
  await page.goto("/models/bmw/3-series");

  const tabs = page.getByRole("navigation", { name: "Generations" });
  const links = tabs.getByRole("link");
  await expect(links).toHaveText(["All years", "E90 2005–2011", "G20 2019–"]);
  const current = tabs.locator('[aria-current="page"]');
  await expect(current).toHaveText("All years");
  const registered = page.locator("dt", { hasText: "First registered" }).locator("+ dd");
  await expect(registered).toHaveText("all years");
  const source = page.getByRole("link", { name: "Generation years from Wikipedia" });
  await expect(source).toHaveCount(0);
});

test("shows the numbers of one generation on its own page", async ({ page }) => {
  const response = await page.goto("/models/bmw/3-series/e90");

  const status = response?.status();
  expect(status).toBe(200);
  await expect(page).toHaveTitle("BMW 3 Series E90 reliability | Lemon Index");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("BMW 3 Series E90");
  const description = page.getByText(
    "How often the BMW 3 Series E90 fails its periodic inspection at each age, compared with the average car of the same age, and which faults it fails for.",
    { exact: true },
  );
  await expect(description).toBeVisible();
  const registered = page.locator("dt", { hasText: "First registered" }).locator("+ dd");
  await expect(registered).toHaveText("2005–2011");
  const years = page.locator("dt", { hasText: "Inspection years" }).locator("+ dd");
  await expect(years).toHaveText("2019–2025");
  const current = page.locator('nav[aria-label="Generations"] [aria-current="page"]');
  await expect(current).toHaveText("E90 2005–2011");
  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  const source = page.getByRole("link", { name: "Generation years from Wikipedia" });
  await expect(source).toHaveAttribute("href", "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)");
});

test("keeps the place of the chart when a generation has no age band with enough cars", async ({
  page,
}) => {
  await page.goto("/models/bmw/3-series/g20");

  const registered = page.locator("dt", { hasText: "First registered" }).locator("+ dd");
  await expect(registered).toHaveText("from 2019");
  const noAgeBands = page.getByText(
    "No age group has at least 100 inspection results yet, so there are no results to show.",
  );
  await expect(noAgeBands).toBeVisible();
  const chart = page.getByRole("application");
  await expect(chart).toHaveCount(0);
  const tabs = page.getByRole("navigation", { name: "Generations" });
  await expect(tabs).toBeVisible();
});

test("keeps the tab row at the same height on the model page and every generation page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const tabs = page.getByRole("navigation", { name: "Generations" });

  await page.goto("/models/bmw/3-series");
  const modelPageTabs = await tabs.boundingBox();
  await page.goto("/models/bmw/3-series/e90");
  const e90Tabs = await tabs.boundingBox();
  await page.goto("/models/bmw/3-series/g20");
  const g20Tabs = await tabs.boundingBox();

  expect(e90Tabs?.y).toBe(modelPageTabs?.y);
  expect(g20Tabs?.y).toBe(modelPageTabs?.y);
  expect(modelPageTabs?.y).toBeLessThan(900);
});

test("keeps the scroll position when a generation tab is clicked", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/models/bmw/3-series");
  await page.evaluate(() => window.scrollTo(0, 300));
  const scrolledTo = await page.evaluate(() => window.scrollY);

  const tabs = page.getByRole("navigation", { name: "Generations" });
  await tabs.getByRole("link", { name: /E90/ }).click();

  await expect(page).toHaveURL("/models/bmw/3-series/e90");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("BMW 3 Series E90");
  const scrollY = await page.evaluate(() => window.scrollY);
  expect(scrollY).toBe(scrolledTo);
});

test("shows no generation tabs for a model without generations", async ({ page }) => {
  await page.goto("/models/toyota/corolla-verso");

  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  const tabs = page.getByRole("navigation", { name: "Generations" });
  await expect(tabs).toHaveCount(0);
});

test("answers 404 for an unknown generation", async ({ page }) => {
  const response = await page.goto("/models/bmw/3-series/e21");

  const status = response?.status();
  expect(status).toBe(404);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Model not found");
});

test("keeps the tab row at the same height on a narrow screen when a generation title is longer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const tabs = page.getByRole("navigation", { name: "Generations" });

  await page.goto("/models/mitsubishi/outlander");
  const modelPageTabs = await tabs.boundingBox();
  await page.goto("/models/mitsubishi/outlander/4th-gen");
  const fourthGenerationTabs = await tabs.boundingBox();

  expect(fourthGenerationTabs?.y).toBe(modelPageTabs?.y);
});

test("keeps the scroll position when moving to a generation without results", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/models/bmw/3-series");
  const tabs = page.getByRole("navigation", { name: "Generations" });
  const tabsBox = await tabs.boundingBox();
  const tabsTop = tabsBox?.y ?? 0;
  const scrollTarget = Math.round(tabsTop - 100);
  await page.evaluate((top) => window.scrollTo(0, top), scrollTarget);
  const scrolledTo = await page.evaluate(() => window.scrollY);

  await tabs.getByRole("link", { name: /G20/ }).click();

  await expect(page).toHaveURL("/models/bmw/3-series/g20");
  const noAgeBands = page.getByText("No age group has at least 100 inspection results yet");
  await expect(noAgeBands).toBeVisible();
  const scrollY = await page.evaluate(() => window.scrollY);
  expect(scrolledTo).toBeGreaterThan(0);
  expect(scrollY).toBe(scrolledTo);
});
