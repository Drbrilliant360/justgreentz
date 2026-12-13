import { expect, test } from "@playwright/test";

/* Phase 6 — Instagram fallback, cron protection and analytics events (SPEC §13, §19). */

test("cron route rejects requests without CRON_SECRET", async ({ request }) => {
  for (const headers of [undefined, { authorization: "Bearer wrong" }]) {
    const response = await request.get("/api/cron/instagram-refresh", {
      headers,
    });
    expect([401, 503]).toContain(response.status());
  }
});

test("Home falls back to the gallery section without an Instagram token", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  // Scoped to #main: the footer carries its own Instagram link.
  await expect(
    page.locator("#main").getByRole("link", { name: /Follow @justgreentz/ }),
  ).toBeVisible();
  await expect(page.locator('a[href*="instagram.com/p/"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("marked clicks send analytics events with no personal data", async ({
  page,
}) => {
  // sessionStorage survives the navigation a click causes.
  await page.addInitScript(() => {
    window.addEventListener("jgtz:analytics", (event) => {
      const seen = JSON.parse(
        sessionStorage.getItem("seen") ?? "[]",
      ) as unknown[];
      seen.push((event as CustomEvent).detail);
      sessionStorage.setItem("seen", JSON.stringify(seen));
    });
  });
  await page.goto("/");
  await page
    .locator("#main")
    .locator('[data-analytics="cta_join_cleanup_click"]')
    .first()
    .click();
  await page.waitForURL(/events|get-involved/);
  const seen = await page.evaluate(() => sessionStorage.getItem("seen"));
  expect(JSON.parse(seen ?? "[]")).toEqual(["cta_join_cleanup_click"]);
});

test("security headers are set on pages and the Studio is not locked down", async ({
  request,
}) => {
  const page = await request.get("/about");
  const headers = page.headers();
  const csp = headers["content-security-policy"] ?? "";
  for (const part of [
    "default-src 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "https://challenges.cloudflare.com",
    "https://cdn.sanity.io",
    "https://tile.openstreetmap.org",
  ]) {
    expect(csp).toContain(part);
  }
  expect(csp).not.toContain("unsafe-eval");
  expect(headers["strict-transport-security"]).toContain("max-age=");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["x-powered-by"]).toBeUndefined();

  const studio = await request.get("/studio");
  expect(studio.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self'",
  );
});

test("every page has a share image that loads without a redirect", async ({
  page,
  request,
}) => {
  for (const route of ["/about", "/sw/about"]) {
    await page.goto(route);
    const url = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(url).toBeTruthy();
    const response = await request.get(new URL(url ?? "").pathname, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  }
});

/* Phase 9 — interaction feedback. */

test.describe("feedback", () => {
  test("a slow page change shows the progress bar, then the page", async ({
    page,
  }) => {
    await page.goto("/about");
    await page.locator("header").first().waitFor();
    // Hold back the next page's data so the bar has time to show.
    await page.route(/\/contact(\?|$)/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page
      .locator("footer")
      .getByRole("link", { name: "Contact" })
      .first()
      .click();
    await expect(
      page.getByRole("progressbar", { name: "Loading page" }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("progressbar")).toHaveCount(0);
  });

  test("an offline submission explains the problem and keeps what was typed", async ({
    page,
    context,
  }) => {
    await page.goto("/contact?subject=school-visit");
    const form = page.locator("#main form[data-hydrated]");
    await form.waitFor();
    await form.getByLabel(/^Name/).fill("Test Person");
    await form.getByLabel(/^Email/).fill("test.person@example.com");
    await form
      .getByLabel(/^Message/)
      .fill("A message long enough to pass validation.");
    await form.getByLabel(/I agree/).check();
    await context.setOffline(true);
    await form.getByRole("button", { name: /send/i }).click();
    await expect(
      page.locator("#main").getByText(/could not reach the server/i),
    ).toBeVisible();
    await expect(form.getByLabel(/^Name/)).toHaveValue("Test Person");
    await expect(form.getByRole("button", { name: /send/i })).toBeEnabled();
    await context.setOffline(false);
  });

  test("the submit button shows it is working and cannot be pressed twice", async ({
    page,
  }) => {
    await page.goto("/contact?subject=school-visit");
    const form = page.locator("#main form[data-hydrated]");
    await form.waitFor();
    await form.getByLabel(/^Name/).fill("Test Person");
    await form.getByLabel(/^Email/).fill("test.person@example.com");
    await form
      .getByLabel(/^Message/)
      .fill("A message long enough to pass validation.");
    await form.getByLabel(/I agree/).check();
    let posts = 0;
    await page.route(/\/contact(\?|$)/, async (route) => {
      if (route.request().method() !== "POST") return route.continue();
      posts += 1;
      await new Promise((resolve) => setTimeout(resolve, 1200));
      await route.abort();
    });
    const button = form.locator('button[type="submit"]');
    await button.click();
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute("aria-busy", "true");
    await button.click({ force: true }).catch(() => {});
    await expect(
      page.locator("#main").getByText(/could not reach the server/i),
    ).toBeVisible();
    expect(posts).toBe(1);
  });
});

for (const width of [768, 1024, 1180, 1280, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "viewport sweep runs once");
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/about",
      "/our-work",
      "/impact",
      "/events",
      "/get-involved/volunteer",
      "/news",
      "/contact",
      "/sw",
      "/sw/about",
      "/sw/events",
    ]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}
