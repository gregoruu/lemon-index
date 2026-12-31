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

test("tells why one model fails with a car that follows the scrolling", async ({ page }) => {
  await page.goto("/");
  const story = page.locator(".fault-story");

  await expect(story.getByRole("heading", { level: 2 })).toHaveText("Why does the most popular car in Estonia fail?");
  await expect(story.locator(".story-step")).toHaveCount(5);
  await expect(story.locator(".story-step").first().locator(".share-bar-fill").first()).toBeAttached();
  await story.locator(".story-step").nth(1).scrollIntoViewIfNeeded();
  await expect(story.locator(".story-car canvas")).toBeVisible();

  await story.getByRole("link", { name: "See all Mitsubishi Outlander results" }).click();
  await expect(page).toHaveURL("/models/mitsubishi/outlander");
});

test("shows every step of the story to people who prefer less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const steps = page.locator(".story-step h3");
  await expect(steps).toHaveCount(5);
  for (const step of await steps.all()) {
    await expect(step).toHaveCSS("opacity", "1");
  }
});

test("draws the failure rate by age while scrolling", async ({ page }) => {
  await page.goto("/");
  const section = page.locator(".age-curve");
  const rate = section.locator(".age-rate");

  await section.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY));
  await expect(rate).not.toHaveText("16.0%");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(rate).toHaveText("16.0%");
  await section.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY));
  await page.waitForTimeout(500);
  await expect(rate).toHaveText("16.0%");
  await expect(section.getByRole("listitem").first()).toHaveText("4 years old: 4.0% failed, Brakes 2.0%, Lights and electrics 3.0%");
});

test("scrolls straight past the drawn age chart on the way back up", async ({ page }) => {
  await page.goto("/");
  const section = page.locator(".age-curve");
  const heading = section.getByRole("heading", { level: 2 });
  const story = page.locator(".fault-story");
  const viewportHeight = page.viewportSize()?.height ?? 0;
  await story.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY));

  await expect(section).toHaveCSS("height", `${viewportHeight}px`);
  const storyTop = await story.evaluate((element) => element.getBoundingClientRect().top);
  expect(Math.abs(storyTop)).toBeLessThan(2);

  await page.evaluate((distance) => window.scrollBy(0, -distance), viewportHeight);
  const before = await heading.boundingBox();
  await page.evaluate(() => window.scrollBy(0, -200));
  const after = await heading.boundingBox();
  const moved = (after?.y ?? 0) - (before?.y ?? 0);
  expect(moved).toBeCloseTo(200, 0);
});

test("points down to the age chart on a short screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/");
  const hint = page.getByRole("link", { name: "Failures by age" });
  await expect(hint).toBeInViewport({ ratio: 1 });

  await hint.click();

  const heading = page.locator(".age-curve").getByRole("heading", { level: 2 });
  await expect(heading).toBeInViewport();
  await expect(hint).not.toBeInViewport();
});
