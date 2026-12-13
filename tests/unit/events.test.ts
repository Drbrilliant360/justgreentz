import { describe, expect, it } from "vitest";
import { eventIcs, googleCalendarUrl } from "@/lib/events/calendar";
import {
  eventTypeKey,
  isPastEvent,
  pickNextEvent,
  placementFor,
  registrationState,
  seatsLeft,
  selectEvents,
} from "@/lib/events/status";
import { eventJsonLd } from "@/lib/seo/json-ld";
import { formatDateTime, formatDayMonth } from "@/lib/utils";
import { eventRegistrationSchema } from "@/lib/validation/event-registration";

const now = new Date("2027-03-01T09:00:00Z");
const event = (overrides: Record<string, unknown> = {}) => ({
  _id: "e1",
  type: "cleanup",
  region: "Dar es Salaam",
  startDateTime: "2027-03-06T06:00:00.000Z",
  endDateTime: "2027-03-06T09:00:00.000Z",
  registrationOpen: true,
  registrationDeadline: null as string | null,
  ...overrides,
});

describe("event status", () => {
  it("is past only once the event has ended", () => {
    expect(isPastEvent(event(), now)).toBe(false);
    expect(isPastEvent(event(), new Date("2027-03-06T07:00:00Z"))).toBe(false);
    expect(isPastEvent(event(), new Date("2027-03-06T09:00:00Z"))).toBe(true);
    expect(
      isPastEvent(
        event({ endDateTime: null }),
        new Date("2027-03-06T06:00:01Z"),
      ),
    ).toBe(true);
  });

  it("explains why registration is closed", () => {
    expect(registrationState(event(), now)).toBe("open");
    expect(registrationState(event({ registrationOpen: false }), now)).toBe(
      "closed",
    );
    expect(registrationState(event({ registrationOpen: null }), now)).toBe(
      "closed",
    );
    expect(
      registrationState(
        event({ registrationDeadline: "2027-02-28T00:00:00Z" }),
        now,
      ),
    ).toBe("deadline");
    expect(
      registrationState(
        event({ registrationDeadline: "2027-03-05T00:00:00Z" }),
        now,
      ),
    ).toBe("open");
    expect(registrationState(event(), new Date("2027-03-06T06:00:00Z"))).toBe(
      "started",
    );
  });

  it("counts seats left without going negative, and null means unlimited", () => {
    expect(seatsLeft(30, 12)).toBe(18);
    expect(seatsLeft(30, 30)).toBe(0);
    expect(seatsLeft(30, 45)).toBe(0);
    expect(seatsLeft(null, 500)).toBeNull();
    expect(seatsLeft(undefined, 0)).toBeNull();
  });

  it("waitlists a group that does not fit entirely", () => {
    expect(placementFor(30, 0, 20)).toBe("registered");
    expect(placementFor(30, 20, 10)).toBe("registered");
    expect(placementFor(30, 20, 11)).toBe("waitlisted");
    expect(placementFor(30, 30, 1)).toBe("waitlisted");
    expect(placementFor(null, 1000, 20)).toBe("registered");
  });

  it("lists upcoming soonest first and past most recent first, with filters", () => {
    const events = [
      event({
        _id: "later",
        startDateTime: "2027-04-01T06:00:00Z",
        endDateTime: null,
        type: "workshop",
        region: "Mwanza",
      }),
      event({
        _id: "old",
        startDateTime: "2026-10-01T06:00:00Z",
        endDateTime: null,
      }),
      event({ _id: "soon" }),
      event({
        _id: "recent",
        startDateTime: "2027-02-01T06:00:00Z",
        endDateTime: null,
      }),
    ];
    const ids = (list: { _id: string }[]) => list.map((item) => item._id);
    expect(ids(selectEvents(events, { when: "upcoming", now }))).toEqual([
      "soon",
      "later",
    ]);
    expect(ids(selectEvents(events, { when: "past", now }))).toEqual([
      "recent",
      "old",
    ]);
    expect(
      ids(selectEvents(events, { when: "upcoming", type: "workshop", now })),
    ).toEqual(["later"]);
    expect(
      ids(selectEvents(events, { when: "upcoming", region: "Mwanza", now })),
    ).toEqual(["later"]);
    expect(
      selectEvents(events, { when: "upcoming", type: "webinar", now }),
    ).toEqual([]);
  });

  it("features the next open event, preferring cleanups", () => {
    const events = [
      event({
        _id: "workshop",
        type: "workshop",
        startDateTime: "2027-03-03T06:00:00Z",
        endDateTime: null,
      }),
      event({
        _id: "closed-cleanup",
        registrationOpen: false,
        startDateTime: "2027-03-02T06:00:00Z",
        endDateTime: null,
      }),
      event({ _id: "cleanup" }),
    ];
    expect(pickNextEvent(events, now)?._id).toBe("cleanup");
    expect(pickNextEvent(events.slice(0, 2), now)?._id).toBe("workshop");
    expect(pickNextEvent(events.slice(1, 2), now)).toBeNull();
    expect(pickNextEvent([], now)).toBeNull();
  });

  it("maps CMS types to message keys", () => {
    expect(eventTypeKey("school-visit")).toBe("school_visit");
    expect(eventTypeKey("webinar")).toBe("webinar");
    expect(eventTypeKey(null)).toBe("cleanup");
  });
});

describe("calendar", () => {
  const calendarEvent = {
    id: "event-sample",
    title: "Beach cleanup",
    description: "Bring a friend.",
    location: "Coco Beach, Dar es Salaam",
    startDateTime: "2027-03-06T06:00:00.000Z", // 09:00 EAT
    endDateTime: "2027-03-06T09:00:00.000Z",
    url: "https://example.org/events/beach-cleanup",
  };

  it("writes an .ics file with UTC times that calendars convert to EAT", () => {
    const ics = eventIcs(calendarEvent);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("DTSTART:20270306T060000Z");
    expect(ics).toContain("DTEND:20270306T090000Z");
    expect(ics).toContain("SUMMARY:Beach cleanup");
    expect(ics).toContain("UID:event-sample@justgreentz");
    expect(ics).toMatch(/LOCATION:Coco Beach\\?, Dar es Salaam/);
    expect(ics).toContain("END:VCALENDAR");
    // 06:00 UTC is 09:00 in Dar es Salaam.
    expect(formatDateTime(calendarEvent.startDateTime, "en")).toBe(
      "6 Mar 2027, 09:00 EAT",
    );
  });

  it("defaults to two hours when the CMS has no end time", () => {
    const ics = eventIcs({ ...calendarEvent, endDateTime: null });
    expect(ics).toContain("DTEND:20270306T080000Z");
  });

  it("builds a Google Calendar link in East Africa Time", () => {
    const url = new URL(googleCalendarUrl(calendarEvent));
    expect(url.origin + url.pathname).toBe(
      "https://calendar.google.com/calendar/render",
    );
    expect(url.searchParams.get("action")).toBe("TEMPLATE");
    expect(url.searchParams.get("text")).toBe("Beach cleanup");
    expect(url.searchParams.get("dates")).toBe(
      "20270306T060000Z/20270306T090000Z",
    );
    expect(url.searchParams.get("ctz")).toBe("Africa/Dar_es_Salaam");
    expect(url.searchParams.get("location")).toBe("Coco Beach, Dar es Salaam");
  });

  it("formats date badges in East Africa Time", () => {
    // 22:30 UTC on the 5th is already the 6th in Tanzania.
    expect(formatDayMonth("2027-03-05T22:30:00Z", "en")).toEqual({
      day: "6",
      month: "Mar",
    });
  });
});

describe("event structured data", () => {
  it("describes a free, in-person event", () => {
    const data = eventJsonLd({
      title: "Beach cleanup",
      path: "/events/beach-cleanup",
      startDateTime: "2027-03-06T06:00:00.000Z",
      endDateTime: "2027-03-06T09:00:00.000Z",
      locationName: "Coco Beach",
      region: "Dar es Salaam",
      lat: -6.77,
      lng: 39.28,
    });
    expect(data).toMatchObject({
      "@type": "Event",
      name: "Beach cleanup",
      startDate: "2027-03-06T06:00:00.000Z",
      endDate: "2027-03-06T09:00:00.000Z",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      isAccessibleForFree: true,
      location: {
        "@type": "Place",
        name: "Coco Beach",
        address: { addressRegion: "Dar es Salaam", addressCountry: "TZ" },
        geo: { latitude: -6.77, longitude: 39.28 },
      },
      organizer: { name: "JustGreenTz" },
    });
    expect(JSON.stringify(data)).not.toMatch(/offers|price/i);
  });
});

describe("event registration schema", () => {
  const registration = {
    eventId: "event-sample",
    fullName: "Asha Juma",
    phone: "0712345678",
    email: "",
    groupSize: "3",
    organization: "",
    ageRange: "18_24",
    guardianConsent: false,
    whatsappOptIn: false,
    privacyConsent: true,
  };
  const firstCodes = (input: unknown) => {
    const result = eventRegistrationSchema.safeParse(input);
    return Object.fromEntries(
      [...(result.error?.issues ?? [])]
        .reverse()
        .map((issue) => [String(issue.path[0]), issue.message]),
    );
  };

  it("accepts a valid registration and converts the group size", () => {
    const result = eventRegistrationSchema.parse(registration);
    expect(result.groupSize).toBe(3);
    expect(result.phone).toBe("+255712345678");
  });

  it("keeps the group between 1 and 20 whole people", () => {
    for (const groupSize of ["0", "21", "2.5", "abc", ""]) {
      expect(firstCodes({ ...registration, groupSize })).toEqual({
        groupSize: "groupSize",
      });
    }
    expect(
      eventRegistrationSchema.parse({ ...registration, groupSize: "20" })
        .groupSize,
    ).toBe(20);
  });

  it("requires guardian consent for under-18s only", () => {
    expect(firstCodes({ ...registration, ageRange: "under_18" })).toEqual({
      guardianConsent: "guardianConsent",
    });
    expect(
      eventRegistrationSchema.safeParse({
        ...registration,
        ageRange: "under_18",
        guardianConsent: true,
      }).success,
    ).toBe(true);
  });

  it("rejects odd event ids and missing consent", () => {
    expect(
      firstCodes({
        ...registration,
        eventId: "x' or 1=1",
        privacyConsent: false,
      }),
    ).toEqual({ eventId: "invalid", privacyConsent: "consent" });
  });
});
