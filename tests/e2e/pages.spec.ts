import { expect, test, type Page } from "@playwright/test";

/*
 * Phase 3 pages, rendered from the seed content (no Sanity project in CI). Seed text is
 * marked "TBC:" on purpose; production strips it (see tests/unit/placeholders.test.ts).
 */

async function jsonLd(page: Page) {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  return blocks.map((block) => JSON.parse(block) as Record<string, unknown>);
}

test("home shows programs, Blue Community, stories and get-involved, but no empty stats", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 2, name: "Our programs" }),
  ).toBeVisible();
  await expect(
    page.locator("article").filter({ hasText: "Water Justice" }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: /Read about our commitment/ }),
  ).toHaveAttribute("href", "https://blue-community.net/justgreentz/");
  await expect(
    page.getByRole("heading", { level: 2, name: "News from our communities" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "There is a place for you." }),
  ).toBeVisible();
  // All four seeded stats are null, so the impact band must be absent — never "0".
  await expect(
    page.getByRole("heading", { name: "Action you can count." }),
  ).toHaveCount(0);
});

test("every page has exactly one h1 and NGO structured data", async ({
  page,
}) => {
  for (const route of [
    "/",
    "/about",
    "/our-work",
    "/our-work/climate-education",
    "/impact",
    "/get-involved",
    "/news",
    "/contact",
    "/privacy",
  ]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 }), route).toHaveCount(1);
    const ngo = (await jsonLd(page)).find((item) => item["@type"] === "NGO");
    expect(ngo, route).toMatchObject({
      name: "JustGreenTz",
      foundingDate: "2025-05",
      founder: { name: "Maria Mukami" },
    });
  }
});

test("about lists the two confirmed milestones and hides the unpublished team", async ({
  page,
}) => {
  await page.goto("/about");
  await expect(
    page.getByRole("heading", { name: "JustGreenTz founded" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Designated a Blue Community" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Our team" })).toHaveCount(0);
});

test("program page has breadcrumbs, structured data and next/previous links", async ({
  page,
}) => {
  await page.goto("/our-work/water-justice");
  const crumbs = page.getByRole("navigation", { name: "Breadcrumbs" });
  await expect(crumbs.getByRole("link", { name: "Our Work" })).toHaveAttribute(
    "href",
    "/our-work",
  );
  expect(
    (await jsonLd(page)).some((item) => item["@type"] === "BreadcrumbList"),
  ).toBe(true);
  const pager = page.getByRole("navigation", { name: "More programs" });
  await expect(pager.getByRole("link")).toHaveCount(2);
  expect((await page.goto("/our-work/does-not-exist"))?.status()).toBe(404);
});

test("impact page explains missing figures instead of showing zeros", async ({
  page,
}) => {
  await page.goto("/impact");
  await expect(
    page.getByText(
      "Impact figures will be published here once they are verified.",
    ),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    /\b0\+?\s*(cleanups|kg|people)/i,
  );
});

test("news list filters by category and the article has Article structured data", async ({
  page,
}) => {
  await page.goto("/news");
  await page
    .getByRole("navigation", { name: "Filter by category" })
    .getByRole("link", { name: "Story" })
    .click();
  await expect(page).toHaveURL(/category=story/);
  await expect(page.locator("article")).toHaveCount(1);

  await page.goto("/news/tbc-sample-post-1");
  const article = (await jsonLd(page)).find(
    (item) => item["@type"] === "Article",
  );
  expect(article).toMatchObject({
    datePublished: "2026-12-01T09:00:00.000Z",
    inLanguage: "en",
  });
  await expect(
    page.getByRole("link", { name: "Share on WhatsApp" }),
  ).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=/);
});

test("contact form preselects the subject from the URL and has labelled fields", async ({
  page,
}) => {
  await page.goto("/contact?subject=school-visit");
  await expect(page.getByLabel(/^Subject/)).toHaveValue("school_visit");
  for (const label of [/^Name/, /^Email \(required\)/, /^Phone/, /^Message/]) {
    await expect(page.getByLabel(label)).toBeVisible();
  }
  await expect(
    page.getByRole("checkbox", { name: /Privacy Notice/ }),
  ).toBeVisible();
});

test("hreflang, canonical and sitemap cover both languages", async ({
  page,
  request,
}) => {
  await page.goto("/sw/about");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/sw\/about$/,
  );
  await expect(
    page.locator('link[rel="alternate"][hreflang="en"]'),
  ).toHaveAttribute("href", /\/about$/);
  await expect(
    page.locator('link[rel="alternate"][hreflang="x-default"]'),
  ).toHaveCount(1);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of [
    "/about<",
    "/sw/about<",
    "/our-work/water-justice<",
    "/sw/news/tbc-sample-post-1<",
  ]) {
    expect(sitemap).toContain(path);
  }
});

test("no payment or donation wording on any content page", async ({ page }) => {
  for (const route of [
    "/",
    "/about",
    "/get-involved",
    "/get-involved/partner",
    "/sw/get-involved/partner",
    "/contact",
  ]) {
    await page.goto(route);
    expect(
      (await page.locator("body").innerText()).toLowerCase(),
      route,
    ).not.toMatch(/donat|m-pesa|payment|changia|mchango/);
  }
});

test("About lists the six objectives in order, in both languages", async ({
  page,
}) => {
  await page.goto("/about");
  const section = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Our objectives" }) });
  const titles = section.locator("ol > li h3");
  await expect(titles).toHaveCount(6);
  await expect(titles.first()).toHaveText("Empower Communities");
  await expect(titles.last()).toHaveText(
    "Inspire Environmental Responsibility",
  );

  await page.goto("/sw/about");
  await expect(
    page.getByRole("heading", { name: "Malengo yetu" }),
  ).toBeVisible();
  await expect(page.getByText("Kuwezesha Jamii")).toBeVisible();
});
