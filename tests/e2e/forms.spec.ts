import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { createHash, randomInt } from "node:crypto";
import postgres from "postgres";

/*
 * Phase 4 forms, submitted for real against the database in DATABASE_URL (a Postgres
 * service in CI). Without a database these tests are skipped. Turnstile and Resend are
 * not configured in tests: the widget is absent and emails are skipped by design.
 */

const DATABASE_URL = process.env.DATABASE_URL;
test.skip(!DATABASE_URL, "DATABASE_URL is not set");

const sql = DATABASE_URL
  ? postgres(DATABASE_URL, { max: 2, prepare: false })
  : (undefined as never);

test.afterAll(async () => {
  if (DATABASE_URL) await sql.end();
});

const unique = () => `${Date.now().toString(36)}${randomInt(1e6)}`;
const phone = () => `07${randomInt(1e7, 1e8 - 1)}`.padEnd(10, "0").slice(0, 10);
const toE164 = (local: string) => `+255${local.slice(1)}`;

// Each test gets its own address, so the rate limiter does not link them together.
test.beforeEach(async ({ page }) => {
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `198.51.${randomInt(256)}.${randomInt(256)}`,
  });
});

async function ready(page: Page, url: string) {
  await page.goto(url);
  // Wait until React has attached to the forms before typing.
  await page.locator("form[data-hydrated]").first().waitFor();
}

test.describe("contact form", () => {
  test("saves an English message and shows the success panel", async ({
    page,
  }) => {
    const email = `contact-${unique()}@example.org`;
    await ready(page, "/contact?subject=school-visit");
    await expect(page.getByLabel("Subject")).toHaveValue("school_visit");
    await page.getByLabel("Name (required)").fill("Asha Juma");
    await page.getByLabel("Email (required)").fill(email);
    await page.getByLabel("Phone").fill("0712 345 678");
    await page.getByLabel("Message").fill("Could you visit our school?");
    await page.getByLabel(/I agree/).check();
    await page.getByRole("button", { name: "Send message" }).click();

    const status = page.getByRole("status").filter({ hasText: "Thank you" });
    await expect(status).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Send message" }),
    ).toHaveCount(0);

    const rows =
      await sql`select * from contact_messages where email = ${email}`;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      name: "Asha Juma",
      phone: "+255712345678",
      subject: "school_visit",
      locale: "en",
      status: "new",
    });
    expect(rows[0]?.privacy_consent_at).toBeInstanceOf(Date);
  });

  test("rejects invalid input in Kiswahili, then saves", async ({ page }) => {
    const email = `mawasiliano-${unique()}@example.org`;
    await ready(page, "/sw/contact");
    await page.getByLabel("Simu").fill("12345");
    await page.getByRole("button", { name: "Tuma ujumbe" }).click();

    const summary = page
      .getByRole("alert")
      .filter({ hasText: "Tafadhali rekebisha" });
    await expect(summary).toBeVisible();
    await expect(summary).toContainText("Sehemu hii inahitajika.");
    await expect(summary).toContainText("Andika namba ya simu ya Tanzania");
    await expect(summary).toContainText("Tafadhali kubali Taarifa ya Faragha");
    await expect(page.getByLabel("Simu")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(
      await sql`select 1 from contact_messages where email = ${email}`,
    ).toHaveLength(0);

    const scan = await new AxeBuilder({ page }).analyze();
    expect(scan.violations.map((v) => v.id)).toEqual([]);

    await page.getByLabel(/^Jina/).fill("Asha Juma");
    await page
      .getByLabel(/^Barua pepe/)
      .first()
      .fill(email);
    await page.getByLabel("Simu").fill("");
    await page.getByLabel(/^Mada/).selectOption("general");
    await page.getByLabel(/^Ujumbe/).fill("Habari, ningependa kujua zaidi.");
    await page.getByLabel(/Ninakubali|Nakubali/).check();
    await page.getByRole("button", { name: "Tuma ujumbe" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Asante" }),
    ).toBeVisible();

    const rows =
      await sql`select locale, phone from contact_messages where email = ${email}`;
    expect(rows).toEqual([{ locale: "sw", phone: null }]);
  });

  test("blocks the 6th submission in 10 minutes from one address", async ({
    page,
  }) => {
    test.slow();
    await page.setExtraHTTPHeaders({
      "x-forwarded-for": `203.0.113.${randomInt(256)}, 10.0.0.1`,
    });
    const tag = unique();
    for (let attempt = 1; attempt <= 6; attempt++) {
      await ready(page, "/contact");
      await page.getByLabel("Name (required)").fill("Rate Limit");
      await page
        .getByLabel("Email (required)")
        .fill(`rate-${tag}-${attempt}@example.org`);
      await page.getByLabel("Subject").selectOption("general");
      await page.getByLabel("Message").fill("Testing the rate limit.");
      await page.getByLabel(/I agree/).check();
      await page.getByRole("button", { name: "Send message" }).click();
      if (attempt <= 5) {
        await expect(
          page.getByRole("status").filter({ hasText: "Thank you" }),
        ).toBeVisible();
      } else {
        await expect(
          page.getByRole("alert").filter({ hasText: "Too many attempts" }),
        ).toBeVisible();
      }
    }
    const rows =
      await sql`select 1 from contact_messages where email like ${`rate-${tag}-%`}`;
    expect(rows).toHaveLength(5);
    // Only hashes are stored, never the address itself.
    const keys = await sql`select key from rate_limits`;
    expect(keys.every((row) => /^[0-9a-f]{64}$/.test(String(row.key)))).toBe(
      true,
    );
  });

  test("pretends to succeed for bots that fill the honeypot, storing nothing", async ({
    page,
  }) => {
    const email = `bot-${unique()}@example.org`;
    await ready(page, "/contact");
    await page.getByLabel("Name (required)").fill("Spam Bot");
    await page.getByLabel("Email (required)").fill(email);
    await page.getByLabel("Subject").selectOption("other");
    await page.getByLabel("Message").fill("Buy cheap things now.");
    await page.getByLabel(/I agree/).check();
    await page.locator('#main input[name="website"]').evaluate((input) => {
      (input as HTMLInputElement).value = "https://spam.example";
    });
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Thank you" }),
    ).toBeVisible();
    expect(
      await sql`select 1 from contact_messages where email = ${email}`,
    ).toHaveLength(0);
  });
});

test.describe("volunteer form", () => {
  test("saves an under-18 sign-up with guardian details, and spots duplicates", async ({
    page,
  }) => {
    const number = phone();
    const fill = async () => {
      await ready(page, "/get-involved/volunteer");
      await page.getByLabel("Full name").fill("Neema Test");
      await page
        .getByLabel("Phone number (required)", { exact: true })
        .fill(number);
      await page.getByLabel("Age (required)").selectOption("under_18");
      await page.getByLabel("Region").selectOption("Mwanza");
      await page.getByLabel("Events & cleanups").check();
      await page.getByLabel("Weekends").check();
      await page.getByLabel(/I agree/).check();
    };

    await fill();
    // Guardian fields appear and are required for under-18s.
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Please fix 2 fields" }),
    ).toBeVisible();
    await page.getByLabel("Parent or guardian's name").fill("Mama Neema");
    await page
      .getByLabel("Parent or guardian's phone number")
      .fill("+255754000111");
    await page.getByLabel("Send me updates on WhatsApp").check();
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Thank you for signing up!" }),
    ).toBeVisible();

    const rows =
      await sql`select * from volunteers where phone = ${toE164(number)}`;
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      full_name: "Neema Test",
      age_range: "under_18",
      guardian_name: "Mama Neema",
      guardian_phone: "+255754000111",
      region: "Mwanza",
      interests: ["events_cleanups"],
      availability: ["weekends"],
      whatsapp_opt_in: true,
      locale: "en",
      status: "new",
    });

    await fill();
    await page.getByLabel("Parent or guardian's name").fill("Mama Neema");
    await page
      .getByLabel("Parent or guardian's phone number")
      .fill("0754000111");
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: "already on our volunteer list" }),
    ).toBeVisible();
    expect(
      await sql`select 1 from volunteers where phone = ${toE164(number)}`,
    ).toHaveLength(1);
  });

  test("works in Kiswahili with a program interest", async ({ page }) => {
    const number = phone();
    await ready(page, "/sw/get-involved/volunteer");
    await page.getByRole("button", { name: "Jisajili" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Tafadhali rekebisha" }),
    ).toBeVisible();
    const scan = await new AxeBuilder({ page }).analyze();
    expect(scan.violations.map((v) => v.id)).toEqual([]);

    await page.getByLabel("Jina kamili").fill("Juma Jaribio");
    await page
      .getByLabel("Namba ya simu (lazima)", { exact: true })
      .fill(number);
    await page.getByLabel("Umri").selectOption("25_34");
    await page.getByLabel("Mkoa").selectOption("Dar es Salaam");
    await page.locator('input[name="interests"]').first().check();
    await page.getByLabel("Siku za kazi").check();
    await page.getByLabel(/Taarifa ya Faragha/).check();
    await page.getByRole("button", { name: "Jisajili" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Asante kwa kujisajili!" }),
    ).toBeVisible();

    const rows =
      await sql`select locale, interests, guardian_name from volunteers where phone = ${toE164(number)}`;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.locale).toBe("sw");
    expect(rows[0]?.interests).toHaveLength(1);
    expect(rows[0]?.guardian_name).toBeNull();
  });
});

test.describe("partner form", () => {
  for (const locale of ["en", "sw"] as const) {
    test(`saves an inquiry (${locale})`, async ({ page }) => {
      const email = `partner-${locale}-${unique()}@example.org`;
      await ready(page, `${locale === "sw" ? "/sw" : ""}/get-involved/partner`);
      const form = page
        .locator("form")
        .filter({ has: page.locator('[name="organizationName"]') });
      await form.locator('[name="organizationName"]').fill("Example School");
      await form.locator('[name="contactName"]').fill("John Doe");
      await form.locator('[name="email"]').fill(email);
      await form.locator('[name="orgType"]').selectOption("school_university");
      await form.locator('[name="message"]').fill("Too short");
      await form
        .locator('[name="interests"][value="school_programme"]')
        .check();
      await form.locator('[name="privacyConsent"]').check();
      await form.getByRole("button").click();
      await expect(
        page.getByRole("alert").filter({
          hasText:
            locale === "sw" ? "angalau herufi 20" : "at least 20 characters",
        }),
      ).toBeVisible();

      await form
        .locator('[name="message"]')
        .fill("We would like to host an awareness session.");
      await form.getByRole("button").click();
      await expect(
        page.getByRole("status").filter({
          hasText:
            locale === "sw" ? "tumepokea ombi lako" : "we have your inquiry",
        }),
      ).toBeVisible();

      const rows =
        await sql`select * from partnership_inquiries where email = ${email}`;
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        organization_name: "Example School",
        org_type: "school_university",
        interests: ["school_programme"],
        locale,
        status: "new",
      });
    });
  }
});

test.describe("newsletter", () => {
  for (const locale of ["en", "sw"] as const) {
    test(`double opt-in sign-up stores a pending subscriber (${locale})`, async ({
      page,
    }) => {
      const email = `news-${locale}-${unique()}@example.org`;
      await ready(page, locale === "sw" ? "/sw" : "/");
      const footer = page.getByRole("contentinfo");
      await footer.locator('input[name="email"]').fill("not-an-email");
      await footer
        .getByRole("button", { name: locale === "sw" ? "Jiunge" : "Subscribe" })
        .click();
      await expect(footer.getByRole("alert")).toContainText(
        locale === "sw" ? "barua pepe sahihi" : "valid email address",
      );
      await footer.locator('input[name="email"]').fill(email);
      await footer
        .getByRole("button", { name: locale === "sw" ? "Jiunge" : "Subscribe" })
        .click();
      await expect(footer.getByRole("status")).toContainText(
        locale === "sw" ? "uthibitishe" : "confirm your email",
      );

      const rows =
        await sql`select * from newsletter_subscribers where email = ${email}`;
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        status: "pending",
        locale,
        confirmed_at: null,
      });
      expect(rows[0]?.confirm_token_hash).toMatch(/^[0-9a-f]{64}$/);
      expect(rows[0]?.unsubscribe_token_hash).toMatch(/^[0-9a-f]{64}$/);
    });
  }

  test("confirm and unsubscribe links work, and bad or expired links do not", async ({
    page,
  }) => {
    const email = `flow-${unique()}@example.org`;
    const hash = (token: string) =>
      createHash("sha256").update(token).digest("hex");
    const confirmToken = `${(Date.now() + 3_600_000).toString(36)}.${unique()}`;
    const unsubscribeToken = `unsub-${unique()}`;
    await sql`insert into newsletter_subscribers (email, locale, status, confirm_token_hash, unsubscribe_token_hash)
      values (${email}, 'en', 'pending', ${hash(confirmToken)}, ${hash(unsubscribeToken)})`;
    const status = async () =>
      (
        await sql`select status from newsletter_subscribers where email = ${email}`
      )[0]?.status;

    await page.goto("/newsletter/confirm?token=wrong");
    await expect(page.getByText("This link is no longer valid.")).toBeVisible();
    expect(await status()).toBe("pending");

    await page.goto(`/newsletter/confirm?token=${confirmToken}`);
    await expect(page.getByText("You're subscribed.")).toBeVisible();
    expect(await status()).toBe("confirmed");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );

    // Opening the unsubscribe link changes nothing until the button is pressed.
    await page.goto(`/newsletter/unsubscribe?token=${unsubscribeToken}`);
    await expect(
      page.getByText("Stop receiving the JustGreenTz newsletter"),
    ).toBeVisible();
    expect(await status()).toBe("confirmed");
    await page.getByRole("button", { name: "Unsubscribe" }).click();
    await expect(page.getByText("You have been unsubscribed.")).toBeVisible();
    expect(await status()).toBe("unsubscribed");

    // An expired confirmation link is refused.
    const expired = `${(Date.now() - 1000).toString(36)}.${unique()}`;
    const other = `expired-${unique()}@example.org`;
    await sql`insert into newsletter_subscribers (email, locale, status, confirm_token_hash, unsubscribe_token_hash)
      values (${other}, 'en', 'pending', ${hash(expired)}, ${hash(unique())})`;
    await page.goto(`/newsletter/confirm?token=${expired}`);
    await expect(page.getByText("This link is no longer valid.")).toBeVisible();
    expect(
      (
        await sql`select status from newsletter_subscribers where email = ${other}`
      )[0]?.status,
    ).toBe("pending");

    await page.goto("/sw/newsletter/unsubscribe?token=nope");
    await expect(page.getByText("Kiungo hiki si sahihi.")).toBeVisible();
  });
});
