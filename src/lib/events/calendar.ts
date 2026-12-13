import { createEvent, type DateArray } from "ics";
import { site } from "@/lib/constants/site";

export type CalendarEvent = {
  id: string;
  title: string;
  description?: string | null;
  location?: string | null;
  startDateTime: string;
  endDateTime?: string | null;
  url: string;
  lat?: number | null;
  lng?: number | null;
};

// Calendar entries need an end; the CMS end time is optional, so fall back to two hours.
const DEFAULT_DURATION_MS = 2 * 60 * 60 * 1000;

const endOf = (event: CalendarEvent) =>
  event.endDateTime
    ? new Date(event.endDateTime)
    : new Date(new Date(event.startDateTime).getTime() + DEFAULT_DURATION_MS);

const utcParts = (date: Date): DateArray => [
  date.getUTCFullYear(),
  date.getUTCMonth() + 1,
  date.getUTCDate(),
  date.getUTCHours(),
  date.getUTCMinutes(),
];

/**
 * An .ics file for one event (SPEC §11.3). Times are written in UTC ("Z"), which
 * every calendar converts to the viewer's zone — 09:00 EAT shows as 09:00 in Tanzania.
 */
export function eventIcs(event: CalendarEvent): string {
  const { error, value } = createEvent({
    uid: `${event.id}@justgreentz`,
    title: event.title,
    description: [event.description, event.url].filter(Boolean).join("\n\n"),
    location: event.location ?? undefined,
    url: event.url,
    start: utcParts(new Date(event.startDateTime)),
    startInputType: "utc",
    startOutputType: "utc",
    end: utcParts(endOf(event)),
    endInputType: "utc",
    endOutputType: "utc",
    ...(typeof event.lat === "number" && typeof event.lng === "number"
      ? { geo: { lat: event.lat, lon: event.lng } }
      : {}),
    organizer: undefined,
    productId: `${site.name}/events`,
    status: "CONFIRMED",
  });
  if (error || !value)
    throw error ?? new Error("Could not create calendar file");
  return value;
}

const compact = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

/** "Add to Google Calendar" link, shown in East Africa Time. */
export function googleCalendarUrl(event: CalendarEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${compact(new Date(event.startDateTime))}/${compact(endOf(event))}`,
    details: [event.description, event.url].filter(Boolean).join("\n\n"),
    ctz: "Africa/Dar_es_Salaam",
  });
  if (event.location) params.set("location", event.location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
