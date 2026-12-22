import { expect, test } from "@playwright/test";

test("compares cars picked with the search and keeps them in the address", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main" });
  await navigation.getByRole("link", { name: "Compare" }).click();

  await expect(page).toHaveURL("/compare");
  await expect(page).toHaveTitle("Compare cars | Lemon Index");
  const search = page.getByRole("combobox", { name: "Add a car" }).first();
  await search.fill("corolla");
  await search.press("Enter");
  await expect(page).toHaveURL("/compare?cars=toyota/corolla-verso");
  await search.fill("niva");
  await page.getByRole("option", { name: "Lada Niva" }).click();

  await expect(page).toHaveURL("/compare?cars=toyota/corolla-verso,lada/niva");
  await expect(page).toHaveTitle("Toyota Corolla Verso, Lada Niva | Lemon Index");
  const sixteenPlus = page.getByRole("row").filter({ hasText: "16+" });
  await expect(sixteenPlus).toContainText("21.2%");
  const brakes = page.locator(".compared-fault-group").filter({ hasText: "Brakes" });
  await expect(brakes).toContainText("7.8% vs 9.1%");
});

test("opens a shared address and drops unknown, malformed and repeated cars", async ({ page }) => {
  const response = await page.goto(
    "/compare?cars=bmw/nope,toyota/corolla-verso,<x>,,Toyota/Corolla-Verso,lada/niva",
  );

  const status = response?.status();
  expect(status).toBe(200);
  const removeButtons = page.getByRole("button", { name: /^Remove/ });
  await expect(removeButtons).toHaveCount(2);
  const chart = page.getByRole("application", {
    name: "Failure rate by car age: Toyota Corolla Verso, Lada Niva",
  });
  await expect(chart).toBeVisible();
});

test("removes a car and brings it back with the back button", async ({ page }) => {
  await page.goto("/compare?cars=toyota/corolla-verso,lada/niva");

  await page.getByRole("button", { name: "Remove Toyota Corolla Verso" }).click();
  await expect(page).toHaveURL("/compare?cars=lada/niva");
  const removeButtons = page.getByRole("button", { name: /^Remove/ });
  await expect(removeButtons).toHaveCount(1);

  await page.goBack();

  await expect(page).toHaveURL("/compare?cars=toyota/corolla-verso,lada/niva");
  await expect(removeButtons).toHaveCount(2);
});

test("starts from an example", async ({ page }) => {
  await page.goto("/compare");

  const example = page.getByRole("button", {
    name: "BMW 3 Series, Audi A4, Mercedes-Benz C-Class",
  });
  await example.click();

  await expect(page).toHaveURL("/compare?cars=bmw/3-series,audi/a4,mercedes-benz/c-class");
  await expect(example).toHaveCount(0);
  await expect(page.getByRole("table")).toBeVisible();
});

test("shows every car of an age when the chart is used with the keyboard", async ({ page }) => {
  await page.goto("/compare?cars=toyota/corolla-verso,lada/niva");

  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  await chart.focus();
  await page.keyboard.press("ArrowRight");

  const tooltip = page.locator(".compare-tooltip");
  await expect(tooltip).toContainText("6-7 years old");
  await expect(tooltip).toContainText("Toyota Corolla Verso");
  await expect(tooltip).toContainText("Fewer than 100 inspection results");
});

test("opens the comparison of a model from its page", async ({ page }) => {
  await page.goto("/models/toyota/corolla-verso");

  const main = page.getByRole("main");
  await main.getByRole("link", { name: "Compare" }).click();

  await expect(page).toHaveURL("/compare?cars=toyota/corolla-verso");
  const removeButton = page.getByRole("button", { name: "Remove Toyota Corolla Verso" });
  await expect(removeButton).toBeVisible();
});

test("fits a narrow screen without cars", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/compare");
  await expect(page.getByRole("application")).toBeVisible();

  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBe(320);
});

test("fits a narrow screen with three cars", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/compare?cars=bmw/3-series,audi/a4,mercedes-benz/c-class");
  await expect(page.getByRole("application")).toBeVisible();

  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBe(320);
});

test("removes two of three cars in a row", async ({ page }) => {
  await page.goto("/compare?cars=toyota/corolla-verso,lada/niva,audi/a4");

  await page.getByRole("button", { name: "Remove Toyota Corolla Verso" }).click();
  await page.getByRole("button", { name: "Remove Audi A4" }).click();

  await expect(page).toHaveURL("/compare?cars=lada/niva");
  await expect(page).toHaveTitle("Lada Niva | Lemon Index");
  const removeButtons = page.getByRole("button", { name: /^Remove/ });
  await expect(removeButtons).toHaveCount(1);
  await expect(removeButtons).toHaveAccessibleName("Remove Lada Niva");
  const carHeader = page.getByRole("columnheader", { name: "Lada Niva" });
  await expect(carHeader).toBeVisible();
});

test("empties the places when the navigation replaces a pending choice", async ({ page }) => {
  await page.route(/\/compare\?cars=/, () => {});
  await page.goto("/compare");
  const search = page.getByRole("combobox", { name: "Add a car" }).first();
  await search.fill("niva");
  await search.press("Enter");
  const removeButton = page.getByRole("button", { name: "Remove Lada Niva" });
  await expect(removeButton).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "Main" });
  await navigation.getByRole("link", { name: "Compare" }).click();

  await expect(removeButton).toHaveCount(0);
  await expect(page).toHaveURL("/compare");
});

test("keeps the age labels apart on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/compare?cars=bmw/3-series,audi/a4,mercedes-benz/c-class");

  const labels = page.locator(".recharts-xAxis-tick-labels .recharts-cartesian-axis-tick-value");
  await expect(labels).toHaveText(["4-5", "8-9", "12-13", "16+"]);
  const boxes = await labels.evaluateAll((elements) =>
    elements.map((element) => {
      const { left, right } = element.getBoundingClientRect();
      return { left, right };
    }),
  );
  for (let index = 1; index < boxes.length; index++) {
    const gap = boxes[index].left - boxes[index - 1].right;
    expect(gap).toBeGreaterThanOrEqual(4);
  }
});
