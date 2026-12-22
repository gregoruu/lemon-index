import { expect, test } from "@playwright/test";

test("opens the methodology from the navigation and leads back home", async ({ page }) => {
  await page.goto("/");

  const navigation = page.getByRole("navigation", { name: "Main" });
  const methodologyLink = navigation.getByRole("link", { name: "Methodology" });
  await methodologyLink.click();

  await expect(page).toHaveURL("/methodology");
  await expect(page).toHaveTitle("Methodology | Lemon Index");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("Methodology");
  await expect(methodologyLink).toHaveAttribute("aria-current", "page");

  const homeLink = navigation.getByRole("link", { name: "Lemon Index" });
  await homeLink.click();

  await expect(page).toHaveURL("/");
});

test("explains the method in sections and links to the dataset and its licence", async ({ page }) => {
  const response = await page.goto("/methodology");

  const status = response?.status();
  expect(status).toBe(200);
  const sectionHeadings = page.getByRole("heading", { level: 2 });
  await expect(sectionHeadings).toHaveText([
    "Data",
    "What counts as failing",
    "Age and the average car",
    "Small samples",
    "Faults",
    "Models and generations",
    "What the numbers cannot say",
  ]);
  const dataset = page.getByRole("link", { name: "Dataset on andmed.eesti.ee" });
  await expect(dataset).toHaveAttribute(
    "href",
    "https://andmed.eesti.ee/datasets/maismaasoidukite-tehnoulevaatused-eestis",
  );
  const licence = page.getByRole("link", { name: "CC BY 4.0 licence" });
  await expect(licence).toHaveAttribute("href", "https://creativecommons.org/licenses/by/4.0/");
  const passat = page.getByRole("row").filter({ hasText: "Volkswagen Passat" });
  await expect(passat).toContainText("5.7%");
  await expect(passat).toContainText("Better than average");
});

test("fits a narrow screen without scrolling sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/methodology");

  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBe(320);
});

test("lets the keyboard reach the example table on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/methodology");

  const licence = page.getByRole("link", { name: "CC BY 4.0 licence" });
  await licence.focus();
  await page.keyboard.press("Tab");

  const examples = page.getByRole("region", { name: "Examples from 2023–2025" });
  await expect(examples).toBeFocused();
});
