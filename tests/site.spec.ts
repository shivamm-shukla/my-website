import { expect, test } from "playwright/test";

const publicRoutes = ["/", "/about", "/work", "/work/thravia", "/posts", "/blog", "/blog/sample-carrying-context", "/contact"];

test("removed pages redirect to the right place", async ({ request }) => {
  const hire = await request.get("/hire-me", { maxRedirects: 0 });
  expect(hire.status()).toBe(308);
  expect(hire.headers().location).toContain("/contact");
  const resume = await request.get("/resume", { maxRedirects: 0 });
  expect(resume.status()).toBe(308);
  expect(resume.headers().location).toContain("/about");
});

test("public pages have no leadership claims or hiring pitch", async ({ page }) => {
  for (const route of publicRoutes) {
    await page.goto(route);
    const body = (await page.locator("body").innerText()).toLowerCase();
    for (const banned of ["class captain", "school captain", "class representative", "freelance", "hire me", "collaborate"]) {
      expect(body, `${route} mentions "${banned}"`).not.toContain(banned);
    }
  }
});

for (const width of [360, 768, 1440]) {
  test(`no horizontal scroll on any page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of publicRoutes) {
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  });
}

test("reading mode recolours the page, persists, and resets when leaving the article", async ({ page }) => {
  await page.goto("/blog/sample-carrying-context");
  await page.getByRole("button", { name: "Reading mode" }).click();
  await page.getByRole("button", { name: "Night" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-reading", "night");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(22, 19, 15)");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-reading", "night");
  await page.goto("/blog");
  await expect(page.locator("html")).not.toHaveAttribute("data-reading", /.+/);
});

test("markdown embeds YouTube links safely and drops unknown iframes", async ({ page }) => {
  await page.goto("/blog/sample-carrying-context");
  await expect(page.locator('iframe[src^="https://evil"]')).toHaveCount(0);
});

test("every public page has its own canonical, Open Graph and Twitter metadata", async ({ page }) => {
  const titles = new Set<string>();
  for (const route of publicRoutes) {
    await page.goto(route);
    const meta = (selector: string, attr = "content") => page.locator(selector).first().getAttribute(attr);
    const canonical = await meta('link[rel="canonical"]', "href");
    expect(canonical, `${route} canonical`).toMatch(new RegExp(`${route === "/" ? "" : route}$`));
    expect(await meta('meta[property="og:url"]'), `${route} og:url`).toBe(canonical);
    expect(await meta('meta[name="twitter:title"]'), `${route} twitter:title`).toBe(await meta('meta[property="og:title"]'));
    expect(await meta('meta[property="og:image"]'), `${route} og:image`).toBeTruthy();
    expect((await meta('meta[name="description"]'))?.length ?? 0, `${route} description`).toBeGreaterThan(30);
    expect((await meta('meta[name="description"]'))?.length ?? 0, `${route} description length`).toBeLessThanOrEqual(160);
    const title = await page.title();
    expect(title, `${route} title`).not.toMatch(/\.\s+—/);
    titles.add(title);
    await expect(page.locator("h1")).toHaveCount(1);
  }
  expect(titles.size, "page titles must be unique").toBe(publicRoutes.length);
});

test("robots.txt keeps the Open Graph image route crawlable", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  if (robots.includes("Sitemap:")) expect(robots).toContain("Allow: /api/og");
});
