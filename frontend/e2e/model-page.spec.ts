import { expect, test } from "@playwright/test";

test("leads with the description and the chart, with all numbers below", async ({ page }) => {
  const response = await page.goto("/models/toyota/corolla-verso");

  const status = response?.status();
  expect(status).toBe(200);
  await expect(page).toHaveTitle("TOYOTA COROLLA VERSO reliability | Lemon Index");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("TOYOTA COROLLA VERSO");
  const description = page.getByText(
    "How often the TOYOTA COROLLA VERSO fails its periodic inspection at each age, compared with the average car of the same age, and which faults it fails for.",
    { exact: true },
  );
  await expect(description).toBeVisible();
  const verdict = page.getByText("less often than the average car");
  await expect(verdict).toHaveCount(0);
  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  const modelPoints = page.locator(".model-point");
  await expect(modelPoints).toHaveCount(2);
  const sixteenPlus = page.getByRole("row").filter({ hasText: "16+" });
  await expect(sixteenPlus).toContainText("21.2%");
  await expect(sixteenPlus).toContainText("Better than average");
  const source = page.getByRole("link", {
    name: "Source: Estonian Transport Administration (Transpordiamet), CC BY 4.0",
  });
  await expect(source).toBeVisible();
});

test("shows every value of an age band when the chart is used with the keyboard", async ({
  page,
}) => {
  await page.goto("/models/toyota/corolla-verso");

  const chart = page.getByRole("application", {
    name: "Failure rate of the TOYOTA COROLLA VERSO by car age, compared with the average car of the same age",
  });
  await expect(chart).toBeVisible();
  await chart.focus();
  await page.keyboard.press("ArrowRight");
  const tooltip = page.locator(".failure-rate-tooltip");
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("16+ years old");
  await expect(tooltip).toContainText("21.2% TOYOTA COROLLA VERSO");
  await expect(tooltip).toContainText("95% confidence interval: 19.9%–22.5%");
  await expect(tooltip).toContainText("25.4% Average car");
  await expect(tooltip).toContainText("3,539 inspection results");
  await expect(tooltip).toContainText("Better than average");
  const announcement = page.locator('[aria-live="polite"]');
  await expect(announcement).toHaveText(
    "16+ years old: 21.2% failed, 95% confidence interval: 19.9%–22.5%. Average car: 25.4%. 3,539 inspection results. Better than average.",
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

test("shows a message instead of the results when no age band has enough cars", async ({ page }) => {
  const response = await page.goto("/models/saab/9-3-cabrio");

  const status = response?.status();
  expect(status).toBe(200);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("SAAB 9-3 CABRIO");
  const noAgeBands = page.getByText(
    "No age group has at least 100 inspection results yet, so there are no results to show.",
  );
  await expect(noAgeBands).toBeVisible();
  const table = page.getByRole("table");
  await expect(table).toHaveCount(0);
  const chart = page.getByRole("application");
  await expect(chart).toHaveCount(0);
  const whyCarsFail = page.getByRole("heading", { name: "Why cars fail" });
  await expect(whyCarsFail).toHaveCount(0);
});

test("shows the results when the model has bands but no overall comparison", async ({
  page,
}) => {
  const response = await page.goto("/models/lada/niva");

  const status = response?.status();
  expect(status).toBe(200);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("LADA NIVA");
  const noAgeBands = page.getByText("No age group has at least 100 inspection results yet");
  await expect(noAgeBands).toHaveCount(0);
  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  const whyCarsFail = page.getByRole("heading", { name: "Why cars fail" });
  await expect(whyCarsFail).toBeVisible();
  const sixteenPlus = page.getByRole("row").filter({ hasText: "16+" });
  await expect(sixteenPlus).toContainText("120");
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
    name: "Failure rate of the TOYOTA COROLLA VERSO by car age, compared with the average car of the same age",
  });
  await expect(chart).toBeVisible();
  await chart.focus();
  await page.keyboard.press("ArrowRight");
  const tooltip = page.locator(".failure-rate-tooltip");
  await expect(tooltip).toBeVisible();

  const chartBox = await chart.boundingBox();
  const tooltipBox = await tooltip.boundingBox();
  const chartRight = (chartBox?.x ?? 0) + (chartBox?.width ?? 0);
  const tooltipRight = (tooltipBox?.x ?? 0) + (tooltipBox?.width ?? 0);
  expect(tooltipBox?.x).toBeGreaterThanOrEqual(chartBox?.x ?? 0);
  expect(tooltipRight).toBeLessThanOrEqual(chartRight);
});
