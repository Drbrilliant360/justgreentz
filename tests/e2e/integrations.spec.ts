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
  await expect(
    page.getByRole("link", { name: /Follow @justgreentz/ }),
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
