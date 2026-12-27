import { expect, test } from "@playwright/test";

test("gives the link of a model and of a generation its own image", async ({ page, request }) => {
  for (const path of ["/models/bmw/3-series", "/models/bmw/3-series/e90"]) {
    await page.goto(path);

    const imageUrl = await page.locator('meta[property="og:image"]').getAttribute("content");
    const { pathname, search } = new URL(imageUrl ?? "");
    expect(pathname).toBe(`${path}/opengraph-image`);
    const image = await request.get(`${pathname}${search}`);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
  }
});

test("has no image for an unknown model", async ({ request }) => {
  const image = await request.get("/models/bmw/unknown/opengraph-image");

  expect(image.status()).toBe(404);
});

test("points search engines to the list of pages", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  const sitemap = await request.get("/sitemap.xml");

  expect(await robots.text()).toContain("/sitemap.xml");
  expect(await sitemap.text()).toContain("/models/bmw/3-series/e90</loc>");
});
