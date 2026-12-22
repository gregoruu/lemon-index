import { expect, test } from "@playwright/test";

test("lists the models of a make against the average car", async ({ page }) => {
  const response = await page.goto("/models/toyota");

  const status = response?.status();
  expect(status).toBe(200);
  await expect(page).toHaveTitle("Toyota reliability | Lemon Index");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Toyota");
  const rows = page.getByRole("listitem");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("Corolla Verso");
  await expect(rows.nth(0)).toContainText("20.9%");
  await expect(rows.nth(0)).toContainText("25.0%");
  await expect(rows.nth(0)).toContainText("3,708");
  await expect(rows.nth(1)).toContainText("Proace City Verso");
});

test("shows a model without an overall comparison last and without a dot", async ({ page }) => {
  await page.goto("/models/toyota");

  const lastRow = page.getByRole("listitem").last();
  await expect(lastRow).toContainText("Aygo X");
  const lastRowPlot = lastRow.getByRole("img");
  await expect(lastRowPlot).toHaveCount(0);
  const plots = page.getByRole("listitem").getByRole("img");
  await expect(plots).toHaveCount(2);
});

test("opens a model and leads back to the make", async ({ page }) => {
  await page.goto("/models/toyota");

  const corollaVerso = page.getByRole("link", { name: "Corolla Verso" });
  await corollaVerso.click();

  await expect(page).toHaveURL("/models/toyota/corolla-verso");
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  const make = breadcrumb.getByRole("link", { name: "Toyota" });
  await make.click();

  await expect(page).toHaveURL("/models/toyota");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Toyota");
});

test("opens all models of the make from a model page", async ({ page }) => {
  await page.goto("/models/toyota/corolla-verso");

  const allModels = page.getByRole("link", { name: "All Toyota models" });
  await allModels.click();

  await expect(page).toHaveURL("/models/toyota");
});

test("answers 404 for an unknown make", async ({ page }) => {
  const response = await page.goto("/models/unknown");

  const status = response?.status();
  expect(status).toBe(404);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Make not found");
});

test("answers 404 for a make address in capital letters", async ({ page }) => {
  const response = await page.goto("/models/TOYOTA");

  const status = response?.status();
  expect(status).toBe(404);
});

test("fits a narrow screen without scrolling sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/models/toyota");

  const firstRow = page.getByRole("listitem").first();
  await expect(firstRow).toContainText("20.9% vs 25.0%");
  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBe(320);
});

test("keeps the focused row below the sticky header when moving back up", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 260 });
  await page.goto("/models/toyota");

  const rows = page.getByRole("listitem").getByRole("link");
  await rows.last().focus();
  const secondRow = rows.nth(1);
  await secondRow.evaluate((row) => window.scrollBy(0, row.getBoundingClientRect().top));
  await page.keyboard.press("Shift+Tab");

  await expect(secondRow).toBeFocused();
  const header = page.getByText("Less often").locator("xpath=ancestor::div[contains(@class, 'sticky')]");
  const headerBox = await header.boundingBox();
  const rowBox = await secondRow.boundingBox();
  const headerBottom = headerBox!.y + headerBox!.height;
  expect(rowBox!.y).toBeGreaterThanOrEqual(headerBottom);
});

test("draws each model at its place without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/models/toyota");

  const plot = page.getByRole("listitem").first().getByRole("img");
  const dot = plot.locator(".ratio-dot");
  const averageCarLeft = await dot.evaluate((element) => element.style.getPropertyValue("--average-car-left"));
  const dotLeft = await dot.evaluate((element) => element.style.left);
  expect(parseFloat(dotLeft)).toBeLessThan(parseFloat(averageCarLeft));
  await context.close();
});
