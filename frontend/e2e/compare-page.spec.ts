import { expect, test, type Page } from "@playwright/test";

test("compares cars picked with the search and keeps them in the address", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main" });
  await navigation.getByRole("link", { name: "Compare" }).click();

  await expect(page).toHaveURL("/compare");
  await expect(page).toHaveTitle("Compare cars | Lemon Index");
  const search = page.getByRole("combobox", { name: "Add a car" });
  await search.fill("corolla");
  await search.press("Enter");
  await expect(page).toHaveURL("/compare?cars=toyota/corolla-verso");
  await search.fill("niva");
  await page.getByRole("option", { name: "Lada Niva" }).click();

  await expect(page).toHaveURL("/compare?cars=toyota/corolla-verso,lada/niva");
  await expect(page).toHaveTitle("Toyota Corolla Verso, Lada Niva | Lemon Index");
  const twentyOhFive = page.getByRole("row").filter({ hasText: "2005" });
  await expect(twentyOhFive).toContainText("21.5%");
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
    name: "Failure rate by first registration year: Toyota Corolla Verso, Lada Niva",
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

test("shows the cars of a year when the chart is used with the keyboard", async ({ page }) => {
  await page.goto("/compare?cars=toyota/corolla-verso,lada/niva");

  const chart = page.getByRole("application");
  await expect(chart).toBeVisible();
  await chart.focus();
  await page.keyboard.press("ArrowLeft");

  const tooltip = page.locator(".compare-tooltip");
  await expect(tooltip).toContainText("First registered 1996");
  await expect(tooltip).toContainText("Lada Niva");
  await expect(tooltip).toContainText("1995–2001");
  await expect(tooltip).not.toContainText("Toyota Corolla Verso");
});

test("opens the comparison of a model from its page", async ({ page }) => {
  await page.goto("/models/toyota/corolla-verso");

  const main = page.getByRole("main");
  await main.getByRole("link", { name: "Compare with another car" }).click();

  await expect(page).toHaveURL("/compare?cars=toyota/corolla-verso");
  const removeButton = page.getByRole("button", { name: "Remove Toyota Corolla Verso" });
  await expect(removeButton).toBeVisible();
});

test("fits a narrow screen without cars", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/compare");
  await expect(page.getByText("Add a car to see how often it fails.")).toBeVisible();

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

test("shows the last choice when two cars are removed in a row", async ({ page }) => {
  let releaseFirstAnswer = () => {};
  const firstAnswerReleased = new Promise<void>((resolve) => {
    releaseFirstAnswer = resolve;
  });
  function isFirstChoice(url: URL) {
    return url.searchParams.get("cars") === "lada/niva,audi/a4";
  }
  await page.goto("/compare?cars=toyota/corolla-verso,lada/niva,audi/a4");
  await page.route(isFirstChoice, async (route) => {
    await firstAnswerReleased;
    await route.continue();
  });

  const firstRequest = page.waitForRequest((request) => isFirstChoice(new URL(request.url())));
  await page.getByRole("button", { name: "Remove Toyota Corolla Verso" }).click();
  await firstRequest;
  await page.getByRole("button", { name: "Remove Audi A4" }).click();
  const firstAnswer = page.waitForEvent("requestfinished", (request) =>
    isFirstChoice(new URL(request.url())),
  );
  releaseFirstAnswer();
  await firstAnswer;

  const carHeaders = page.getByRole("columnheader");
  await expect(page).toHaveURL("/compare?cars=lada/niva");
  await expect(page).toHaveTitle("Lada Niva | Lemon Index");
  await expect(carHeaders).toContainText(["Year", "Lada Niva"]);

  await page.goBack();
  await expect(page).toHaveURL("/compare?cars=toyota/corolla-verso,lada/niva,audi/a4");
  await expect(carHeaders).toContainText(["Year", "Toyota Corolla Verso", "Lada Niva", "Audi A4"]);

  await page.goForward();
  await expect(page).toHaveURL("/compare?cars=lada/niva");
  await expect(carHeaders).toContainText(["Year", "Lada Niva"]);
});

test("leaves a listed car without details out of the title and the page", async ({ page }) => {
  await page.goto("/compare?cars=volvo/v70,lada/niva");

  await expect(page).toHaveTitle("Lada Niva | Lemon Index");
  const removeButtons = page.getByRole("button", { name: /^Remove/ });
  await expect(removeButtons).toHaveCount(1);
  await expect(removeButtons).toHaveAccessibleName("Remove Lada Niva");
});

test("keeps the end labels of neighbouring years apart on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/compare?cars=nissan/qashqai-plus-2,chrysler/town-country");

  const labels = page.locator(".compare-end-label text");
  await expect(labels).toHaveText(["Qashqai+2", "Town & C…"]);
  const [first, second] = await labels.evaluateAll((elements) =>
    elements.map((element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      return { left, right, top, bottom };
    }),
  );
  expect(second.left).toBeLessThan(first.right);
  const upper = first.top < second.top ? first : second;
  const lower = first.top < second.top ? second : first;
  expect(lower.top).toBeGreaterThanOrEqual(upper.bottom - 1);
});

test("empties the places when the navigation replaces a pending choice", async ({ page }) => {
  await page.route(/\/compare\?cars=/, () => {});
  await page.goto("/compare");
  const search = page.getByRole("combobox", { name: "Add a car" });
  await search.fill("niva");
  await search.press("Enter");
  const removeButton = page.getByRole("button", { name: "Remove Lada Niva" });
  await expect(removeButton).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "Main" });
  await navigation.getByRole("link", { name: "Compare" }).click();

  await expect(removeButton).toHaveCount(0);
  await expect(page).toHaveURL("/compare");
});

test("keeps the year labels apart on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/compare?cars=bmw/3-series,audi/a4,mercedes-benz/c-class");

  const labels = page.locator(".year-tick");
  await expect(labels).toHaveText(["2002", "2004", "2006"]);
  const boxes = await labels.evaluateAll((elements) =>
    elements.map((element) => {
      const { left, right } = element.getBoundingClientRect();
      return { left, right };
    }),
  );
  const leftToRight = boxes.toSorted((first, second) => first.left - second.left);
  for (let index = 1; index < leftToRight.length; index++) {
    const gap = leftToRight[index].left - leftToRight[index - 1].right;
    expect(gap).toBeGreaterThanOrEqual(4);
  }
});

async function placeOnLine(page: Page, slot: number) {
  const line = page.locator(`.line-targets path[data-slot="${slot}"]`).last();
  await line.scrollIntoViewIfNeeded();
  return line.evaluate((element) => {
    const path = element as SVGPathElement;
    const middle = path.getPointAtLength(path.getTotalLength() / 2);
    const chart = path.ownerSVGElement?.getBoundingClientRect();
    return { x: (chart?.left ?? 0) + middle.x, y: (chart?.top ?? 0) + middle.y };
  });
}

test("highlights a car with a click near its line and again removes it", async ({ page }) => {
  await page.goto("/compare?cars=toyota/corolla-verso,chrysler/town-country");
  const corolla = page.getByRole("button", { name: "Toyota Corolla Verso", exact: true });
  const chrysler = page.getByRole("button", { name: "Chrysler Town & Country", exact: true });
  await expect(page.locator(".line-targets")).toBeVisible();

  const onCorolla = await placeOnLine(page, 0);
  await page.mouse.click(onCorolla.x, onCorolla.y - 8);
  await expect(corolla).toHaveAttribute("aria-pressed", "true");
  await page.mouse.click(onCorolla.x, onCorolla.y - 8);
  await expect(corolla).toHaveAttribute("aria-pressed", "false");

  const onChrysler = await placeOnLine(page, 1);
  await page.mouse.click(onChrysler.x, onChrysler.y + 8);
  await expect(chrysler).toHaveAttribute("aria-pressed", "true");
  await expect(corolla).toHaveAttribute("aria-pressed", "false");
});

test("compares five cars on a phone and highlights one with a tap", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto(
    "/compare?cars=toyota/corolla-verso,lada/niva,audi/a4,bmw/3-series,chrysler/town-country,mitsubishi/outlander",
  );

  const removeButtons = page.getByRole("button", { name: /^Remove/ });
  await expect(removeButtons).toHaveCount(5);
  await expect(page.getByRole("combobox", { name: "Add a car" })).toHaveCount(0);
  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(contentWidth).toBe(390);

  const onChrysler = await placeOnLine(page, 4);
  await page.touchscreen.tap(onChrysler.x, onChrysler.y);
  const chrysler = page.getByRole("button", { name: "Chrysler Town & Country", exact: true });
  await expect(chrysler).toHaveAttribute("aria-pressed", "true");
  await context.close();
});

test("opens the page of a car from its card", async ({ page }) => {
  await page.goto("/compare?cars=toyota/corolla-verso,lada/niva");

  await page.getByRole("link", { name: "Model page of the Lada Niva" }).click();

  await expect(page).toHaveURL("/models/lada/niva");
});

test("fits the whole chart with three cars on the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/compare?cars=toyota/corolla-verso,lada/niva,audi/a4");

  const confidenceKey = page.getByText("95% confidence interval", { exact: true }).first();
  await expect(confidenceKey).toBeInViewport({ ratio: 1 });
  const card = page.locator("section").filter({ has: page.getByRole("application") });
  await expect(card).toBeInViewport({ ratio: 1 });
});

test("adds a generation with the search and switches a card to another one", async ({ page }) => {
  await page.goto("/compare?cars=bmw/3-series");

  const search = page.getByRole("combobox", { name: "Add a car" });
  await search.fill("e90");
  const results = page.getByRole("listbox", { name: "Search results" });
  await expect(results.getByRole("option")).toHaveText("BMW 3 Series E902005–2011");
  await search.press("Enter");
  await expect(page).toHaveURL("/compare?cars=bmw/3-series,bmw/3-series/e90");
  await expect(page).toHaveTitle("BMW 3 Series, BMW 3 Series E90 | Lemon Index");

  const generation = page.getByRole("combobox", { name: "Generation of car 1, BMW 3 Series" });
  await generation.selectOption({ label: "G20 2019–" });

  await expect(page).toHaveURL("/compare?cars=bmw/3-series/g20,bmw/3-series/e90");
  const carHeaders = page.getByRole("columnheader");
  await expect(carHeaders).toContainText(["Year", "BMW 3 Series G20", "BMW 3 Series E90"]);
});

test("opens a generation without results", async ({ page }) => {
  const response = await page.goto("/compare?cars=bmw/3-series/g20,bmw/3-series/e99");

  const status = response?.status();
  expect(status).toBe(200);
  await expect(page).toHaveTitle("BMW 3 Series G20 | Lemon Index");
  await expect(page.getByText("Fewer than 100 inspection results, so there is nothing")).toBeVisible();
});

test("opens the comparison of a generation from its page and leads back", async ({ page }) => {
  await page.goto("/models/bmw/3-series/e90");

  await page.getByRole("main").getByRole("link", { name: "Compare with another car" }).click();
  await expect(page).toHaveURL("/compare?cars=bmw/3-series/e90");
  await page.getByRole("link", { name: "Model page of the BMW 3 Series E90" }).click();

  await expect(page).toHaveURL("/models/bmw/3-series/e90");
});

test("keeps the generation and the page link inside the card on every width", async ({ page }) => {
  await page.goto("/compare?cars=bmw/3-series,mitsubishi/outlander,audi/a4");
  const link = page.getByRole("link", { name: "Model page of the BMW 3 Series" });
  const removeButton = page.getByRole("button", { name: "Remove BMW 3 Series" });

  for (const width of [320, 640, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const linkBox = await link.boundingBox();
    const removeBox = await removeButton.boundingBox();
    const linkRight = (linkBox?.x ?? 0) + (linkBox?.width ?? 0);
    const removeRight = (removeBox?.x ?? 0) + (removeBox?.width ?? 0);
    expect(linkRight).toBeLessThanOrEqual(removeRight);
    const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(contentWidth).toBe(width);
  }
});

async function pauseClock(page: Page) {
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 1000);
}

test("undoes quick switches of the generation with one step back", async ({ page }) => {
  await page.clock.install();
  await page.goto("/compare?cars=bmw/3-series");
  await expect(page.locator(".line-targets, .car-point").first()).toBeVisible();
  await pauseClock(page);
  const generation = page.getByRole("combobox", { name: "Generation of car 1, BMW 3 Series" });

  await generation.selectOption({ label: "E90 2005–2011" });
  await page.clock.runFor(200);
  await generation.selectOption({ label: "G20 2019–" });
  await page.clock.runFor(299);
  await expect(page).toHaveURL("/compare?cars=bmw/3-series");
  await page.clock.resume();
  await expect(page).toHaveURL("/compare?cars=bmw/3-series/g20");

  await page.goBack();

  await expect(page).toHaveURL("/compare?cars=bmw/3-series");
  await expect(generation).toHaveValue("bmw/3-series");
});

test("forgets a switch when the user goes back right after it", async ({ page }) => {
  await page.clock.install();
  await page.goto("/compare?cars=audi/a4");
  const search = page.getByRole("combobox", { name: "Add a car" });
  await search.fill("bmw 3 series");
  await search.press("Enter");
  await expect(page).toHaveURL("/compare?cars=audi/a4,bmw/3-series");
  await pauseClock(page);

  const generation = page.getByRole("combobox", { name: "Generation of car 2, BMW 3 Series" });
  await generation.selectOption({ label: "E90 2005–2011" });
  await page.goBack();
  await page.clock.runFor(1000);
  await page.clock.resume();

  await expect(page).toHaveURL("/compare?cars=audi/a4");
  await expect(generation).toHaveCount(0);
  await expect(page.getByRole("columnheader")).toContainText(["Year", "Audi A4"]);
});

test("highlights a car by its line beside a generation without results", async ({ page }) => {
  await page.goto("/compare?cars=bmw/3-series/g20,toyota/corolla-verso");

  const onCorolla = await placeOnLine(page, 1);
  await page.mouse.click(onCorolla.x, onCorolla.y);

  const corolla = page.getByRole("button", { name: "Toyota Corolla Verso", exact: true });
  await expect(corolla).toHaveAttribute("aria-pressed", "true");
});
