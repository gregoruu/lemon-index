import { expect, test, type Page } from "@playwright/test";

test("leads with the description and the chart, with all numbers below", async ({ page }) => {
  const response = await page.goto("/models/toyota/corolla-verso");

  const status = response?.status();
  expect(status).toBe(200);
  await expect(page).toHaveTitle("Toyota Corolla Verso reliability | Lemon Index");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Toyota Corolla Verso");
  const description = page.getByText(
    "How often the Toyota Corolla Verso fails its periodic inspection, compared with the average car first registered in the same year.",
    { exact: true },
  );
  await expect(description).toBeVisible();
  const verdict = page.getByText("less often than the average car");
  await expect(verdict).toHaveCount(0);
  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  const dots = page.locator(".year-dot");
  await expect(dots).toHaveCount(3);
  const values = page.getByRole("definition");
  await expect(values).toContainText(["20.9%", "25.6%", "19.6%–22.2%", "3,708"]);
  const rows = page.getByRole("rowheader");
  await expect(rows).toHaveText(["2006", "2005", "2002–2004"]);
  const newestYear = page.getByRole("row").filter({ hasText: "2006" });
  await expect(newestYear).toContainText("14.0%");
  await expect(newestYear).toContainText("Better than average");
  const source = page.getByRole("link", {
    name: "Source: Estonian Transport Administration (Transpordiamet), CC BY 4.0",
  });
  await expect(source).toBeVisible();
});

test("shows every value of a registration year when the chart is used with the keyboard", async ({
  page,
}) => {
  await page.goto("/models/toyota/corolla-verso");

  const chart = page.getByRole("application", {
    name: "Failure rate of the Toyota Corolla Verso by first registration year, compared with the average car of the same year",
  });
  await expect(chart).toBeVisible();
  await chart.focus();
  const tooltip = page.locator(".failure-rate-tooltip");
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("First registered 2002–2004");
  await expect(tooltip).toContainText("25.0% Toyota Corolla Verso");
  await expect(tooltip).toContainText("95% confidence interval: 22.9%–27.3%");
  await expect(tooltip).toContainText("27.2% Average car first registered in 2002–2004");
  await expect(tooltip).toContainText("1,480 inspection results");
  await expect(tooltip).toContainText("About average");
  const announcement = page.locator('[aria-live="polite"]');
  await expect(announcement).toHaveText(
    "First registered 2002–2004: 25.0% failed, 95% confidence interval: 22.9%–27.3%. Average car first registered in 2002–2004: 27.2%. 1,480 inspection results. About average.",
  );
});

test("shows why cars fail with one row per group", async ({ page }) => {
  await page.goto("/models/toyota/corolla-verso");

  const section = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Why cars fail" }),
  });
  await expect(section).toBeVisible();
  const groupNames = section.locator(".fault-group-name");
  await expect(groupNames).toHaveText([
    "Lights and electrics",
    "Brakes",
    "Emissions",
    "Chassis and body",
    "Axles, wheels, tyres and suspension",
    "Other equipment",
    "Visibility",
    "Steering",
    "Identification",
  ]);
  const brakes = section.locator(".fault-group-row").filter({ hasText: "Brakes" });
  await expect(brakes).toContainText("7.8% vs 9.1%");
});

test("describes a group in a tooltip on hover", async ({ page }) => {
  await page.goto("/models/toyota/corolla-verso");

  const brakes = page.locator(".fault-group-row").filter({ hasText: "Brakes" });
  await brakes.hover();

  const tooltip = page.locator(".tooltip-card");
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("7.8% of these cars vs 9.1% of the average car of the same age");
  await expect(tooltip).toContainText("95% confidence interval: 7.0%–8.8%");
  await expect(tooltip).toContainText("291 of 3,708 inspection results");
});

test("keeps the tooltip inside the screen near the bottom edge", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 730 });
  await page.goto("/models/toyota/corolla-verso");

  const identification = page.locator(".fault-group-row").filter({ hasText: "Identification" });
  await identification.evaluate((row) => row.scrollIntoView({ block: "end" }));
  await identification.hover();

  const tooltip = page.locator(".tooltip-card");
  await expect(tooltip).toHaveCSS("opacity", "1");
  const tooltipBox = await tooltip.boundingBox();
  const tooltipTop = tooltipBox?.y ?? -1;
  const tooltipBottom = tooltipTop + (tooltipBox?.height ?? 0);
  const tooltipRight = (tooltipBox?.x ?? 0) + (tooltipBox?.width ?? 0);
  expect(tooltipTop).toBeGreaterThanOrEqual(0);
  expect(tooltipBottom).toBeLessThanOrEqual(730);
  expect(tooltipRight).toBeLessThanOrEqual(1536);
});

test("opens a group in a card on click and closes it with Escape", async ({ page }) => {
  await page.goto("/models/toyota/corolla-verso");

  const steering = page.getByRole("button").filter({ hasText: "Steering" });
  await steering.click();

  const card = page.getByRole("dialog", { name: "Steering" });
  await expect(card).toBeVisible();
  await expect(card).toContainText("0.5% vs 2.2%");
  await expect(card).toContainText("Steering: mechanical condition");

  await page.keyboard.press("Escape");

  await expect(card).toHaveCount(0);
});

test("opens a group in a card with the keyboard and closes it with the close button", async ({
  page,
}) => {
  await page.goto("/models/toyota/corolla-verso");

  const brakes = page.getByRole("button").filter({ hasText: "Brakes" });
  await brakes.focus();
  await page.keyboard.press("Enter");

  const card = page.getByRole("dialog", { name: "Brakes" });
  await expect(card).toBeVisible();
  const subgroupRows = card.locator(".fault-subgroup-row");
  await expect(subgroupRows).toHaveCount(5);
  await expect(subgroupRows.first()).toContainText("Parking brake performance");

  await card.getByRole("button", { name: "Close" }).click();

  await expect(card).toHaveCount(0);
  await expect(brakes).toBeFocused();
});

test("closes the card on a click outside it", async ({ page }) => {
  await page.goto("/models/toyota/corolla-verso");

  const emissions = page.getByRole("button").filter({ hasText: "Emissions" });
  await emissions.click();
  const card = page.getByRole("dialog", { name: "Emissions" });
  await expect(card).toBeVisible();

  await page.mouse.click(5, 5);

  await expect(card).toHaveCount(0);
});

test("shows a message instead of the results when the model has too few cars", async ({ page }) => {
  const response = await page.goto("/models/saab/9-3");

  const status = response?.status();
  expect(status).toBe(200);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Saab 9-3");
  const noResults = page.getByText(
    "Fewer than 100 inspection results, so there is nothing to show yet.",
  );
  await expect(noResults).toBeVisible();
  const table = page.getByRole("table");
  await expect(table).toHaveCount(0);
  const chart = page.getByRole("application");
  await expect(chart).toHaveCount(0);
  const whyCarsFail = page.getByRole("heading", { name: "Why cars fail" });
  await expect(whyCarsFail).toHaveCount(0);
});

test("shows the results when the model has years but no overall comparison", async ({
  page,
}) => {
  const response = await page.goto("/models/lada/niva");

  const status = response?.status();
  expect(status).toBe(200);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Lada Niva");
  const noResults = page.getByText("Fewer than 100 inspection results");
  await expect(noResults).toHaveCount(0);
  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  const whyCarsFail = page.getByRole("heading", { name: "Why cars fail" });
  await expect(whyCarsFail).toBeVisible();
  const onlyYears = page.getByRole("row").filter({ hasText: "1995–2001" });
  await expect(onlyYears).toContainText("120");
});

test("answers 404 for an unknown model", async ({ page }) => {
  const response = await page.goto("/models/toyota/tundmatu");

  const status = response?.status();
  expect(status).toBe(404);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Model not found");
});

test("answers 404 for the old Estonian address", async ({ page }) => {
  const response = await page.goto("/mudel/toyota/corolla-verso");

  const status = response?.status();
  expect(status).toBe(404);
});

test("keeps the tooltip inside the chart on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/models/toyota/corolla-verso");

  const chart = page.getByRole("application", {
    name: "Failure rate of the Toyota Corolla Verso by first registration year, compared with the average car of the same year",
  });
  await expect(chart).toBeVisible();
  await chart.focus();
  await page.keyboard.press("ArrowLeft");
  const tooltip = page.locator(".failure-rate-tooltip");
  await expect(tooltip).toBeVisible();

  const chartBox = await chart.boundingBox();
  const tooltipBox = await tooltip.boundingBox();
  const chartRight = (chartBox?.x ?? 0) + (chartBox?.width ?? 0);
  const tooltipRight = (tooltipBox?.x ?? 0) + (tooltipBox?.width ?? 0);
  expect(tooltipBox?.x).toBeGreaterThanOrEqual(chartBox?.x ?? 0);
  expect(tooltipRight).toBeLessThanOrEqual(chartRight);
});

test("shows a registration year when the chart is tapped", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/models/toyota/corolla-verso");

  const newestYear = page.locator(".year-dot").last();
  await newestYear.tap();

  const tooltip = page.locator(".failure-rate-tooltip");
  await expect(tooltip).toContainText("First registered 2006");
  await context.close();
});

test("draws the fault bars on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/models/toyota/corolla-verso");

  const bar = page.locator(".fault-group-row").first().locator('[aria-hidden="true"]').first();
  const barBox = await bar.boundingBox();

  expect(barBox?.width).toBeGreaterThan(200);
});

test("fits a narrow screen without scrolling sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/models/toyota/corolla-verso");

  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBe(320);
});

test("keeps the interval and the inspection results apart on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/models/toyota/corolla-verso");

  const interval = page.getByText("19.6%–22.2%", { exact: true }).first();
  const results = page.getByText("3,708", { exact: true }).first();
  const intervalBox = await interval.boundingBox();
  const resultsBox = await results.boundingBox();
  const intervalEnd = (intervalBox?.x ?? 0) + (intervalBox?.width ?? 0);
  expect(intervalBox?.width).toBeGreaterThan(100);
  expect(resultsBox?.x).toBeGreaterThan(intervalEnd + 8);
});

test("names the only registration year on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/models/tesla/model-3");

  const labels = page.locator(".year-tick");
  await expect(labels).toHaveText(["2019"]);
});

test("shows nothing between the years without a result", async ({ page }) => {
  await page.goto("/models/volvo/v40");

  const dots = page.locator(".year-dot");
  const lastBeforeTheGap = await dots.nth(19).boundingBox();
  const firstAfterTheGap = await dots.nth(20).boundingBox();
  const left = lastBeforeTheGap?.x ?? 0;
  const right = firstAfterTheGap?.x ?? 0;
  const y = lastBeforeTheGap?.y ?? 0;
  const tooltip = page.locator(".failure-rate-tooltip");
  await page.mouse.move(left, y);
  await expect(tooltip).toContainText("First registered 2004");

  await page.mouse.move((left + right) / 2, y);

  await expect(tooltip).toHaveCount(0);
  const cursor = page.locator(".year-cursor");
  await expect(cursor).toHaveCount(0);
});

test("keeps the year labels apart at 320 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/models/volvo/v40");

  const distance = await smallestDistanceBetweenYearLabels(page);

  expect(distance).toBeGreaterThan(4);
});

test("keeps the year labels apart at 390 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/models/volvo/v40");

  const distance = await smallestDistanceBetweenYearLabels(page);

  expect(distance).toBeGreaterThan(4);
});

test("keeps the year labels apart at 640 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 800 });
  await page.goto("/models/volvo/v40");

  const distance = await smallestDistanceBetweenYearLabels(page);

  expect(distance).toBeGreaterThan(4);
});

test("keeps the year labels apart at 700 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 800 });
  await page.goto("/models/volvo/v40");

  const distance = await smallestDistanceBetweenYearLabels(page);

  expect(distance).toBeGreaterThan(4);
});

test("keeps the year labels apart at 768 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 });
  await page.goto("/models/volvo/v40");

  const distance = await smallestDistanceBetweenYearLabels(page);

  expect(distance).toBeGreaterThan(4);
});

test("keeps the year labels apart at 1280 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/models/volvo/v40");

  const distance = await smallestDistanceBetweenYearLabels(page);

  expect(distance).toBeGreaterThan(4);
});

async function smallestDistanceBetweenYearLabels(page: Page): Promise<number> {
  const labels = page.locator(".year-tick");
  await expect(labels.first()).toBeVisible();
  const boxes = await labels.evaluateAll((elements) =>
    elements.map((element) => {
      const { left, right } = element.getBoundingClientRect();
      return { left, right };
    }),
  );
  const leftToRight = boxes.toSorted((first, second) => first.left - second.left);
  const distances = leftToRight.slice(1).map((box, index) => box.left - leftToRight[index].right);
  return Math.min(...distances);
}

test("shows more years in the table with the button", async ({ page }) => {
  await page.goto("/models/volvo/v40");

  const rows = page.getByRole("rowheader");
  await expect(rows).toHaveCount(10);
  await page.getByRole("button", { name: "Show more years" }).click();

  await expect(rows).toHaveCount(20);
  const showLess = page.getByRole("button", { name: "Show less" });
  await showLess.click();

  await expect(rows).toHaveCount(10);
  await expect(page.getByRole("button", { name: "Show more years" })).toBeInViewport();
});

test("loads the details of a fault group only when it is opened", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/fault-subgroups")) {
      requests.push(new URL(request.url()).search);
    }
  });
  await page.goto("/models/bmw/3-series/e90");
  const brakes = page.getByRole("button").filter({ hasText: "Brakes" });
  await expect(brakes).toBeVisible();
  expect(requests).toEqual([]);

  await brakes.click();
  const card = page.getByRole("dialog", { name: "Brakes" });
  await expect(card.locator(".fault-subgroup-row")).toHaveCount(5);
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await brakes.click();
  await expect(card.locator(".fault-subgroup-row")).toHaveCount(5);

  expect(requests).toEqual(["?car=bmw%2F3-series%2Fe90&group=1"]);
});

test("shows the car when a fault group is opened", async ({ page }) => {
  await page.goto("/models/bmw/3-series");

  await page.locator(".fault-group-row").filter({ hasText: "Brakes" }).click();
  const card = page.locator(".expanded-card");
  const car = card.getByRole("img", { name: "Drawing of a car, highlighted: Brakes" });

  await expect(car.locator("canvas")).toBeVisible();
  await expect(card.locator(".fault-subgroup-row")).toHaveCount(5);

  await page.keyboard.press("Escape");
  await expect(car).toHaveCount(0);
});

test("loads the 3D code on a phone only when a fault group is opened", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const scripts: string[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.url());
    }
  });
  await page.goto("/models/bmw/3-series", { waitUntil: "networkidle" });
  const scriptsBeforeOpening = scripts.length;

  await page.locator(".fault-group-row").filter({ hasText: "Brakes" }).click();
  await expect(page.locator(".expanded-card .car-model canvas")).toBeVisible();

  expect(scripts.length).toBeGreaterThan(scriptsBeforeOpening);
});
