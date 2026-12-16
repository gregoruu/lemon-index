import { expect, test } from "@playwright/test";

test("shows the failure rates of a model", async ({ page }) => {
  const response = await page.goto("/models/toyota/corolla-verso");

  const status = response?.status();
  expect(status).toBe(200);
  await expect(page).toHaveTitle("TOYOTA COROLLA VERSO reliability | Lemon Index");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("TOYOTA COROLLA VERSO");
  const inspectionYears = page.getByText("Inspection years: 2024, 2025", { exact: true });
  await expect(inspectionYears).toBeVisible();
  const sixteenPlus = page.getByRole("row").filter({ hasText: "16+" });
  await expect(sixteenPlus).toContainText("21.2%");
  const source = page.getByRole("link", {
    name: "Source: Estonian Transport Administration (Transpordiamet), CC BY 4.0",
  });
  await expect(source).toBeVisible();
});

test("shows a message instead of the table when no age band has enough vehicles", async ({ page }) => {
  const response = await page.goto("/models/saab/9-5");

  const status = response?.status();
  expect(status).toBe(200);
  const inspectionYear = page.getByText("Inspection year: 2025", { exact: true });
  await expect(inspectionYear).toBeVisible();
  const noAgeBands = page.getByText(
    "No age group has at least 100 inspected cars yet, so there are no results to show.",
  );
  await expect(noAgeBands).toBeVisible();
  const table = page.getByRole("table");
  await expect(table).toHaveCount(0);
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
