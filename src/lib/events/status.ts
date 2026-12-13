/*
 * Pure event rules shared by pages and the registration action (SPEC §8.6, §11.3).
 * Times are ISO strings from the CMS; comparisons are in absolute time.
 */

export const eventTypes = [
  "cleanup",
  "workshop",
  "school-visit",
  "campaign",
  "webinar",
] as const;
export type EventType = (typeof eventTypes)[number];

/** Message key for an event type ("school-visit" → "school_visit"). */
export function eventTypeKey(
  type: string | null | undefined,
): "cleanup" | "workshop" | "school_visit" | "campaign" | "webinar" {
  switch (type) {
    case "workshop":
    case "campaign":
    case "webinar":
      return type;
    case "school-visit":
      return "school_visit";
    default:
      return "cleanup";
  }
}

export type EventTiming = {
  startDateTime: string;
  endDateTime?: string | null;
  registrationOpen?: boolean | null;
  registrationDeadline?: string | null;
};

/** An event is past once it has ended (or started, when no end time is given). */
export function isPastEvent(event: EventTiming, now = new Date()): boolean {
  return new Date(event.endDateTime ?? event.startDateTime) <= now;
}

export type RegistrationState = "open" | "closed" | "deadline" | "started";

/** Why registration is or is not possible right now. */
export function registrationState(
  event: EventTiming,
  now = new Date(),
): RegistrationState {
  if (new Date(event.startDateTime) <= now) return "started";
  if (!event.registrationOpen) return "closed";
  if (event.registrationDeadline && new Date(event.registrationDeadline) <= now)
    return "deadline";
  return "open";
}

/** Seats still free, or null when the event has no limit. Never negative. */
export function seatsLeft(
  capacity: number | null | undefined,
  taken: number,
): number | null {
  if (capacity === null || capacity === undefined) return null;
  return Math.max(0, capacity - taken);
}

/** Registered when the whole group fits, otherwise waitlisted (SPEC §11.3). */
export function placementFor(
  capacity: number | null | undefined,
  taken: number,
  groupSize: number,
): "registered" | "waitlisted" {
  if (capacity === null || capacity === undefined) return "registered";
  return taken + groupSize > capacity ? "waitlisted" : "registered";
}

type Listable = EventTiming & { type?: string | null; region?: string | null };

/**
 * Splits and orders events for the list page: upcoming soonest first, past most
 * recent first, optionally narrowed by type and region.
 */
export function selectEvents<T extends Listable>(
  events: readonly T[],
  {
    when,
    type,
    region,
    now = new Date(),
  }: {
    when: "upcoming" | "past";
    type?: string | null;
    region?: string | null;
    now?: Date;
  },
): T[] {
  const start = (event: T) => new Date(event.startDateTime).getTime();
  return events
    .filter((event) => isPastEvent(event, now) === (when === "past"))
    .filter((event) => !type || event.type === type)
    .filter((event) => !region || event.region === region)
    .sort((a, b) =>
      when === "past" ? start(b) - start(a) : start(a) - start(b),
    );
}

/** The event to feature on Home: the next one open for registration, cleanups first. */
export function pickNextEvent<T extends Listable>(
  events: readonly T[],
  now = new Date(),
): T | null {
  const open = selectEvents(events, { when: "upcoming", now }).filter(
    (event) => registrationState(event, now) === "open",
  );
  return open.find((event) => event.type === "cleanup") ?? open[0] ?? null;
}
