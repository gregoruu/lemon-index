import { expect, test } from "@playwright/test";

test("shows the failure rates of a model", async ({ page }) => {
  const response = await page.goto("/mudel/TOYOTA/COROLLA%20VERSO");

  const status = response?.status();
  expect(status).toBe(200);
  await expect(page).toHaveTitle("TOYOTA COROLLA VERSO töökindlus | Lemon Index");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("TOYOTA COROLLA VERSO");
  const inspectionYears = page.getByText("Ülevaatuste aastad: 2024, 2025", { exact: true });
  await expect(inspectionYears).toBeVisible();
  const sixteenPlus = page.getByRole("row").filter({ hasText: "16+" });
  await expect(sixteenPlus).toContainText("21,2%");
  const source = page.getByRole("link", { name: "Allikas: Transpordiamet" });
  await expect(source).toBeVisible();
});

test("shows a message instead of the table when no age band has enough vehicles", async ({ page }) => {
  const response = await page.goto("/mudel/SAAB/9-5");

  const status = response?.status();
  expect(status).toBe(200);
  const inspectionYear = page.getByText("Ülevaatuse aasta: 2025", { exact: true });
  await expect(inspectionYear).toBeVisible();
  const noAgeBands = page.getByText(
    "Ühegi vanusevahemiku kohta pole vähemalt 100 autot, seega tulemusi ei näidata.",
  );
  await expect(noAgeBands).toBeVisible();
  const table = page.getByRole("table");
  await expect(table).toHaveCount(0);
});

test("answers 404 for an unknown model", async ({ page }) => {
  const response = await page.goto("/mudel/TOYOTA/TUNDMATU");

  const status = response?.status();
  expect(status).toBe(404);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Mudelit ei leitud");
});
