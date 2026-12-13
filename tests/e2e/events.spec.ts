import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { randomInt } from "node:crypto";
import postgres from "postgres";

/*
 * Phase 5: events and registration, using the seeded sample event
 * (6 March 2027, 09:00 EAT, 30 seats). Seed text is marked "TBC:" on purpose.
 */

const SLUG = "tbc-sample-cleanup";
const EVENT_ID = "event-sample";
const DATABASE_URL = process.env.DATABASE_URL;

async function ready(page: Page, url: string) {
  await page.goto(url);
  // Wait until React has attached to the forms before typing.
  await page.locator("form[data-hydrated]").first().waitFor();
}

test("events list shows upcoming events, filters and an empty past tab", async ({
  page,
}) => {
  await page.goto("/events");
  await expect(
    page.getByRole("heading", { level: 1, name: "Events" }),
  ).toBeVisible();
  const card = page
    .locator("article")
    .filter({ hasText: "Sample cleanup event" });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("Cleanup");
  await expect(card).toContainText("6 Mar 2027, 09:00 EAT");
  await expect(card.getByRole("link")).toHaveAttribute(
    "href",
    `/events/${SLUG}`,
  );
  await expect(page.getByRole("link", { name: "Upcoming" })).toHaveAttribute(
    "aria-current",
    "true",
  );

  const scan = await new AxeBuilder({ page }).analyze();
  expect(scan.violations.map((v) => v.id)).toEqual([]);

  await page.getByLabel("Type").selectOption("workshop");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/type=workshop/);
  await expect(page.getByText("No events scheduled right now.")).toBeVisible();
  await expect(page.getByLabel("Type")).toHaveValue("workshop");

  await page.goto("/events?when=past");
  await expect(page.getByRole("link", { name: "Past" })).toHaveAttribute(
    "aria-current",
    "true",
  );
  await expect(page.getByText("No past events to show yet.")).toBeVisible();

  await page.goto("/sw/events?region=Mwanza");
  await expect(
    page.getByText("Hakuna tukio lililopangwa kwa sasa."),
  ).toBeVisible();
});

test("event page shows details, calendar links and Event structured data", async ({
  page,
}) => {
  await page.goto(`/events/${SLUG}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Sample cleanup event",
  );
  await expect(page.locator("time").first()).toContainText(
    "6 Mar 2027, 09:00–12:00 EAT",
  );
  await expect(
    page.getByRole("heading", { name: "Meeting point" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "What to bring" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Register for this event" }),
  ).toBeVisible();

  const google = page.getByRole("link", { name: "Google Calendar" }).first();
  const href = new URL((await google.getAttribute("href")) ?? "");
  expect(href.searchParams.get("dates")).toBe(
    "20270306T060000Z/20270306T090000Z",
  );
  expect(href.searchParams.get("ctz")).toBe("Africa/Dar_es_Salaam");
  await expect(
    page.getByRole("link", { name: "Share on WhatsApp" }).first(),
  ).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=/);

  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const event = blocks
    .map((block) => JSON.parse(block) as Record<string, unknown>)
    .find((item) => item["@type"] === "Event");
  expect(event).toMatchObject({
    startDate: "2027-03-06T06:00:00.000Z",
    endDate: "2027-03-06T09:00:00.000Z",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    isAccessibleForFree: true,
    location: { "@type": "Place" },
    organizer: { name: "JustGreenTz" },
  });

  const scan = await new AxeBuilder({ page }).analyze();
  expect(scan.violations.map((v) => v.id)).toEqual([]);
});

test("calendar file downloads with the right times; unknown events are 404", async ({
  request,
  page,
}) => {
  const response = await request.get(`/api/events/${SLUG}/ics?locale=sw`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/calendar");
  expect(response.headers()["content-disposition"]).toContain(`${SLUG}.ics`);
  const ics = await response.text();
  expect(ics).toContain("DTSTART:20270306T060000Z");
  expect(ics).toContain("DTEND:20270306T090000Z");
  expect(ics).toContain(`/sw/events/${SLUG}`);

  expect((await request.get("/api/events/no-such-event/ics")).status()).toBe(
    404,
  );
  expect((await page.goto("/events/no-such-event"))?.status()).toBe(404);
});

test("home features the next event with a register link", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Join us on the ground." }),
  });
  await expect(section).toContainText("Sample cleanup event");
  await expect(section.getByRole("link", { name: "Register" })).toHaveAttribute(
    "href",
    `/events/${SLUG}#register`,
  );
  await expect(section.getByText(/Starts in/)).toBeVisible();
});

test("under-18s must confirm guardian consent (Kiswahili)", async ({
  page,
}) => {
  await ready(page, `/sw/events/${SLUG}`);
  const form = page
    .locator("form")
    .filter({ has: page.locator('[name="groupSize"]') });
  await form.locator('[name="ageRange"]').selectOption("under_18");
  await form.locator('[name="groupSize"]').fill("25");
  await form.getByRole("button", { name: "Jisajili" }).click();
  const summary = page
    .getByRole("alert")
    .filter({ hasText: "Tafadhali rekebisha" });
  await expect(summary).toContainText("Andika namba kuanzia 1 hadi 20.");
  await expect(summary).toContainText("ridhaa ya mzazi au mlezi");
  const scan = await new AxeBuilder({ page }).analyze();
  expect(scan.violations.map((v) => v.id)).toEqual([]);
});

test.describe("registration", () => {
  // These tests change seat counts for the one seeded event, so they run once, in order.
  test.describe.configure({ mode: "serial" });
  test.skip(!DATABASE_URL, "DATABASE_URL is not set");
  test.skip(
    ({ viewport }) => (viewport?.width ?? 0) < 600,
    "runs once, on desktop",
  );

  const sql = DATABASE_URL
    ? postgres(DATABASE_URL, { max: 2, prepare: false })
    : (undefined as never);
  const phone = () =>
    `07${randomInt(1e7, 1e8 - 1)}`.slice(0, 10).padEnd(10, "0");
  const toE164 = (local: string) => `+255${local.slice(1)}`;

  // Clean-up lives inside the test: hooks also run for the skipped mobile project
  // and would delete rows while the desktop run is in progress.
  const reset = () =>
    sql`delete from event_registrations where event_id = ${EVENT_ID}`;
  test.afterAll(async () => {
    await sql.end();
  });
  test.beforeEach(async ({ page }) => {
    await page.setExtraHTTPHeaders({
      "x-forwarded-for": `198.18.${randomInt(256)}.${randomInt(256)}`,
    });
  });

  async function register(page: Page, number: string, people: number) {
    await ready(page, `/events/${SLUG}`);
    const form = page
      .locator("form")
      .filter({ has: page.locator('[name="groupSize"]') });
    await form.locator('[name="fullName"]').fill("Test Participant");
    await form.locator('[name="phone"]').fill(number);
    await form.locator('[name="groupSize"]').fill(String(people));
    await form.locator('[name="ageRange"]').selectOption("25_34");
    await form.locator('[name="privacyConsent"]').check();
    await form.getByRole("button", { name: "Register" }).click();
  }
  const status = async (number: string) =>
    (
      await sql`select status, group_size, event_slug, locale from event_registrations
      where event_id = ${EVENT_ID} and phone = ${toE164(number)}`
    )[0];
  const seats = (page: Page) => page.getByTestId("seats-left");

  test("fills seats, blocks duplicates, waitlists past capacity and updates seats left", async ({
    page,
  }) => {
    test.slow();
    const first = phone();
    const second = phone();
    const third = phone();
    await reset();

    // 20 of 30 seats.
    await register(page, first, 20);
    await expect(
      page.getByRole("status").filter({ hasText: "You're registered!" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Calendar file (.ics)" }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Share on WhatsApp" }).first(),
    ).toBeVisible();
    expect(await status(first)).toMatchObject({
      status: "registered",
      group_size: 20,
      event_slug: SLUG,
      locale: "en",
    });
    await page.goto(`/events/${SLUG}`);
    await expect(seats(page)).toHaveText("10 seats left");

    // Same phone again: blocked, nothing new stored.
    await register(page, first, 2);
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: "You're already registered." }),
    ).toBeVisible();
    expect(
      await sql`select 1 from event_registrations where event_id = ${EVENT_ID}`,
    ).toHaveLength(1);

    // 11 people do not fit in the 10 seats left: waitlist, seats unchanged.
    await register(page, second, 11);
    await expect(
      page.getByRole("status").filter({ hasText: "You're on the waitlist." }),
    ).toBeVisible();
    expect(await status(second)).toMatchObject({
      status: "waitlisted",
      group_size: 11,
    });
    await page.goto(`/events/${SLUG}`);
    await expect(seats(page)).toHaveText("10 seats left");

    // Exactly 10 fit; the event is then full everywhere it is listed.
    await register(page, third, 10);
    await expect(
      page.getByRole("status").filter({ hasText: "You're registered!" }),
    ).toBeVisible();
    expect(await status(third)).toMatchObject({
      status: "registered",
      group_size: 10,
    });
    await page.goto(`/events/${SLUG}`);
    await expect(seats(page)).toHaveText("Full — join the waitlist");
    await expect(
      page.getByText("This event is full. Register to join the waitlist."),
    ).toBeVisible();
    await page.goto("/events");
    await expect(
      page.locator("article").filter({ hasText: "Sample cleanup event" }),
    ).toContainText("Full — join the waitlist");
    await reset();
  });
});
