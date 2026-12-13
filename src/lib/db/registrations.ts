import { and, eq, inArray, sql } from "drizzle-orm";
import { placementFor } from "@/lib/events/status";
import { getDb, schema, type Db } from "./index";

const { eventRegistrations: registrations } = schema;

/**
 * Seats taken per event: the people in every `registered` (or `attended`) group.
 * Waitlisted and cancelled registrations do not hold seats. Returns an empty map
 * when there is no database, so pages still render.
 */
export async function getSeatsTaken(
  eventIds: readonly string[],
): Promise<Map<string, number>> {
  const db = getDb();
  if (!db || eventIds.length === 0) return new Map();
  try {
    const rows = await db
      .select({
        eventId: registrations.eventId,
        taken: sql<number>`coalesce(sum(${registrations.groupSize}), 0)::int`,
      })
      .from(registrations)
      .where(
        and(
          inArray(registrations.eventId, [...eventIds]),
          inArray(registrations.status, ["registered", "attended"]),
        ),
      )
      .groupBy(registrations.eventId);
    return new Map(rows.map((row) => [row.eventId, row.taken]));
  } catch {
    console.error("[events] seat count failed");
    return new Map();
  }
}

export type RegistrationInput = {
  eventId: string;
  eventSlug: string;
  capacity: number | null | undefined;
  fullName: string;
  phone: string;
  email?: string;
  groupSize: number;
  organization?: string;
  ageRange: (typeof schema.ageRanges)[number];
  guardianConsent: boolean;
  whatsappOptIn: boolean;
  locale: "en" | "sw";
};

export type RegistrationOutcome = "registered" | "waitlisted" | "duplicate";

/**
 * Registers a group for an event (SPEC §11.3). Everything happens in one transaction
 * holding a per-event lock, so two people cannot both take the last seat.
 */
export async function registerForEvent(
  db: Db,
  input: RegistrationInput,
): Promise<RegistrationOutcome> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${input.eventId}))`,
    );

    const [existing] = await tx
      .select({ id: registrations.id, status: registrations.status })
      .from(registrations)
      .where(
        and(
          eq(registrations.eventId, input.eventId),
          eq(registrations.phone, input.phone),
        ),
      )
      .limit(1);
    if (existing && existing.status !== "cancelled") return "duplicate";

    const [seats] = await tx
      .select({
        taken: sql<number>`coalesce(sum(${registrations.groupSize}), 0)::int`,
      })
      .from(registrations)
      .where(
        and(
          eq(registrations.eventId, input.eventId),
          inArray(registrations.status, ["registered", "attended"]),
        ),
      );
    const status = placementFor(
      input.capacity,
      seats?.taken ?? 0,
      input.groupSize,
    );

    const values = {
      eventId: input.eventId,
      eventSlug: input.eventSlug,
      fullName: input.fullName,
      phone: input.phone,
      email: input.email ?? null,
      groupSize: input.groupSize,
      organization: input.organization ?? null,
      ageRange: input.ageRange,
      guardianConsent: input.guardianConsent,
      whatsappOptIn: input.whatsappOptIn,
      privacyConsentAt: new Date(),
      locale: input.locale,
      status,
    };
    if (existing) {
      // Someone who cancelled earlier is signing up again: reuse their row.
      await tx
        .update(registrations)
        .set(values)
        .where(eq(registrations.id, existing.id));
    } else {
      await tx.insert(registrations).values(values);
    }
    return status;
  });
}
