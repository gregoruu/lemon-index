import { expect, test } from "@playwright/test";

const searchName = "Search for a make, model or generation";

test("opens another car from the navigation and loads the cars on the first use", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/search-models")) {
      requests.push(request.url());
    }
  });
  await page.goto("/models/toyota/corolla-verso");
  const search = page.getByRole("combobox", { name: searchName });
  await expect(search).toBeVisible();
  expect(requests).toHaveLength(0);

  await search.fill("e90");
  await expect(page.getByRole("option")).toHaveText("BMW 3 Series E902005–2011");
  await search.press("Enter");

  await expect(page).toHaveURL("/models/bmw/3-series/e90");
  await expect(search).toHaveValue("");
  await search.fill("niva");
  await page.getByRole("option", { name: "Lada Niva" }).click();
  await expect(page).toHaveURL("/models/lada/niva");
  expect(requests).toHaveLength(1);
});

test("has one search on the home page", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("combobox", { name: searchName })).toHaveCount(1);
  const navigation = page.getByRole("navigation", { name: "Main" });
  await expect(navigation.getByRole("combobox")).toHaveCount(0);
});

test("opens the search with a button on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/methodology");
  const search = page.getByRole("combobox", { name: searchName });
  await expect(search).toBeHidden();

  await page.getByRole("button", { name: "Open the search" }).click();

  await expect(search).toBeFocused();
  await search.fill("niva");
  await page.getByRole("option", { name: "Lada Niva" }).click();
  await expect(page).toHaveURL("/models/lada/niva");
  await expect(search).toBeHidden();
});
