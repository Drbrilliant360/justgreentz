import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/sw",
  "/about",
  "/sw/about",
  "/our-work",
  "/our-work/water-justice",
  "/impact",
  "/get-involved",
  "/get-involved/volunteer",
  "/get-involved/partner",
  "/news",
  "/sw/news/annual-report-2025",
  "/contact",
  "/privacy",
  "/safeguarding",
  "/sw/events",
  "/design-system",
  "/sw/design-system",
  "/no-such-page",
];

for (const route of routes) {
  test(`axe: no violations on ${route}`, async ({ page }) => {
    await page.goto(route);
    // List pages stream in behind a loading skeleton; scan the finished page.
    await page.locator("h1").first().waitFor();
    const results = await new AxeBuilder({ page })
      .withTags([
        "wcag2a",
        "wcag2aa",
        "wcag21a",
        "wcag21aa",
        "wcag22aa",
        "best-practice",
      ])
      .analyze();
    expect(
      results.violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`,
      ),
    ).toEqual([]);
  });
}

test("home renders the hero, one h1 and no console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on(
    "console",
    (message) => message.type() === "error" && errors.push(message.text()),
  );
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Safe, fair and green communities for everyone.",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("skip link is the first focusable element and moves focus to main", async ({
  page,
}) => {
  await page.goto("/about");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("header turns solid after scrolling on home", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header");
  await expect(header).toHaveClass(/bg-transparent/);
  await page.mouse.wheel(0, 400);
  await expect(header).toHaveClass(/bg-sand-50/);
});

test("unknown pages return a styled, localized 404", async ({ page }) => {
  const response = await page.goto("/sw/hakuna-ukurasa");
  expect(response?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("lang", "sw");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Ukurasa huu haupatikani.",
  );
});

test("no payment or donation wording on any shell page", async ({ page }) => {
  for (const route of ["/", "/sw", "/design-system"]) {
    await page.goto(route);
    const text = (await page.locator("body").innerText()).toLowerCase();
    expect(text).not.toMatch(/donat|m-pesa|payment|changia/);
  }
});

test.describe("desktop navigation", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "desktop only");

  test("language switch keeps the current page", async ({ page }) => {
    await page.goto("/about");
    await page
      .getByRole("banner")
      .getByRole("link", { name: "Kiswahili" })
      .click();
    await expect(page).toHaveURL(/\/sw\/about$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "sw");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Kuhusu JustGreenTz",
    );

    await page
      .getByRole("banner")
      .getByRole("link", { name: "English" })
      .click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("active route is marked and the dropdown works from the keyboard", async ({
    page,
  }) => {
    await page.goto("/about");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const trigger = nav.getByRole("button", { name: "News & Events" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(nav.getByRole("link", { name: "Events" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(nav.getByRole("link", { name: "Events" })).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.press("Enter");
    await nav.getByRole("link", { name: "News", exact: true }).press("Enter");
    await expect(page).toHaveURL(/\/news$/);
  });
});

test.describe("mobile navigation", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024, "mobile only");

  test("menu opens, traps focus, closes with Esc and returns focus", async ({
    page,
  }) => {
    await page.goto("/");
    const open = page.getByRole("button", { name: "Open menu" });
    await open.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();

    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      expect(
        await dialog.evaluate((el) => el.contains(document.activeElement)),
      ).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });

  test("menu navigates and language switch keeps the page", async ({
    page,
  }) => {
    await page.goto("/impact");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Kiswahili" })
      .click();
    await expect(page).toHaveURL(/\/sw\/impact$/);

    await page.getByRole("button", { name: "Fungua menyu" }).click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Wasiliana Nasi" })
      .click();
    await expect(page).toHaveURL(/\/sw\/contact$/);
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("no horizontal overflow at 360px", async ({ page }) => {
    for (const route of ["/", "/design-system"]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
  });
});
