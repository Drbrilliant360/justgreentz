import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

/*
 * Database schema (SPEC §10). The database stores form submissions only; content
 * lives in Sanity. Never edit an applied migration — change this file and run
 * `pnpm db:generate` to create a new one.
 */

export const ageRanges = ["under_18", "18_24", "25_34", "35_plus"] as const;
export const orgTypes = [
  "ngo",
  "company",
  "school_university",
  "government",
  "media",
  "other",
] as const;
export const subjects = [
  "general",
  "volunteering",
  "school_visit",
  "partnership",
  "media",
  "other",
] as const;

export const localeEnum = pgEnum("locale", ["en", "sw"]);
export const ageRangeEnum = pgEnum("age_range", ageRanges);
export const volunteerStatusEnum = pgEnum("volunteer_status", [
  "new",
  "contacted",
  "active",
  "inactive",
]);
export const registrationStatusEnum = pgEnum("registration_status", [
  "registered",
  "waitlisted",
  "cancelled",
  "attended",
]);
export const orgTypeEnum = pgEnum("org_type", orgTypes);
export const inquiryStatusEnum = pgEnum("inquiry_status", [
  "new",
  "in_discussion",
  "closed",
]);
export const contactSubjectEnum = pgEnum("contact_subject", subjects);
export const messageStatusEnum = pgEnum("message_status", [
  "new",
  "replied",
  "closed",
]);
export const subscriberStatusEnum = pgEnum("subscriber_status", [
  "pending",
  "confirmed",
  "unsubscribed",
]);

const tz = (name: string) => timestamp(name, { withTimezone: true });

/** Columns every submissions table shares. */
const base = {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: tz("created_at").notNull().defaultNow(),
  updatedAt: tz("updated_at").$onUpdate(() => new Date()),
};

export const volunteers = pgTable(
  "volunteers",
  {
    ...base,
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(), // E.164 +255XXXXXXXXX
    email: text("email"),
    ageRange: ageRangeEnum("age_range").notNull(),
    guardianName: text("guardian_name"), // required when under_18
    guardianPhone: text("guardian_phone"), // required when under_18
    region: text("region").notNull(),
    institution: text("institution"),
    interests: text("interests").array().notNull(),
    availability: text("availability").array().notNull(),
    skills: text("skills"),
    howHeard: text("how_heard"),
    whatsappOptIn: boolean("whatsapp_opt_in").notNull().default(false),
    privacyConsentAt: tz("privacy_consent_at").notNull(),
    locale: localeEnum("locale").notNull(),
    status: volunteerStatusEnum("status").notNull().default("new"),
  },
  (t) => [
    unique("volunteers_phone_unique").on(t.phone),
    index("volunteers_created_at_idx").on(t.createdAt),
  ],
);

export const eventRegistrations = pgTable(
  "event_registrations",
  {
    ...base,
    eventId: text("event_id").notNull(), // Sanity _id
    eventSlug: text("event_slug").notNull(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    groupSize: integer("group_size").notNull().default(1), // 1–20
    organization: text("organization"),
    ageRange: ageRangeEnum("age_range").notNull(),
    guardianConsent: boolean("guardian_consent").notNull().default(false),
    whatsappOptIn: boolean("whatsapp_opt_in").notNull().default(false),
    privacyConsentAt: tz("privacy_consent_at").notNull(),
    locale: localeEnum("locale").notNull(),
    status: registrationStatusEnum("status").notNull().default("registered"),
  },
  (t) => [
    unique("event_registrations_event_phone_unique").on(t.eventId, t.phone),
    index("event_registrations_event_status_idx").on(t.eventId, t.status),
  ],
);

export const partnershipInquiries = pgTable("partnership_inquiries", {
  ...base,
  organizationName: text("organization_name").notNull(),
  contactName: text("contact_name").notNull(),
  role: text("role"),
  email: text("email").notNull(),
  phone: text("phone"),
  orgType: orgTypeEnum("org_type").notNull(),
  interests: text("interests").array().notNull(),
  message: text("message").notNull(),
  privacyConsentAt: tz("privacy_consent_at").notNull(),
  locale: localeEnum("locale").notNull(),
  status: inquiryStatusEnum("status").notNull().default("new"),
});

export const contactMessages = pgTable(
  "contact_messages",
  {
    ...base,
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    subject: contactSubjectEnum("subject").notNull(),
    message: text("message").notNull(),
    privacyConsentAt: tz("privacy_consent_at").notNull(),
    locale: localeEnum("locale").notNull(),
    status: messageStatusEnum("status").notNull().default("new"),
  },
  (t) => [index("contact_messages_status_idx").on(t.status)],
);

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  ...base,
  email: text("email").notNull().unique(),
  locale: localeEnum("locale").notNull(),
  status: subscriberStatusEnum("status").notNull().default("pending"),
  confirmTokenHash: text("confirm_token_hash"),
  unsubscribeTokenHash: text("unsubscribe_token_hash").notNull(),
  confirmedAt: tz("confirmed_at"),
});

/** Rate-limit counters. `key` is sha256(salt + ip + action); raw IPs are never stored. */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: tz("window_start").notNull(),
  count: integer("count").notNull(),
});

/** Single row holding the long-lived Instagram token, encrypted at rest (Phase 6). */
export const instagramTokens = pgTable("instagram_tokens", {
  id: integer("id")
    .primaryKey()
    .default(sql`1`),
  accessToken: text("access_token").notNull(),
  expiresAt: tz("expires_at").notNull(),
});
