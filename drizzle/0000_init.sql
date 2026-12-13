CREATE TYPE "public"."age_range" AS ENUM('under_18', '18_24', '25_34', '35_plus');--> statement-breakpoint
CREATE TYPE "public"."contact_subject" AS ENUM('general', 'volunteering', 'school_visit', 'partnership', 'media', 'other');--> statement-breakpoint
CREATE TYPE "public"."inquiry_status" AS ENUM('new', 'in_discussion', 'closed');--> statement-breakpoint
CREATE TYPE "public"."locale" AS ENUM('en', 'sw');--> statement-breakpoint
CREATE TYPE "public"."message_status" AS ENUM('new', 'replied', 'closed');--> statement-breakpoint
CREATE TYPE "public"."org_type" AS ENUM('ngo', 'company', 'school_university', 'government', 'media', 'other');--> statement-breakpoint
CREATE TYPE "public"."registration_status" AS ENUM('registered', 'waitlisted', 'cancelled', 'attended');--> statement-breakpoint
CREATE TYPE "public"."subscriber_status" AS ENUM('pending', 'confirmed', 'unsubscribed');--> statement-breakpoint
CREATE TYPE "public"."volunteer_status" AS ENUM('new', 'contacted', 'active', 'inactive');--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"subject" "contact_subject" NOT NULL,
	"message" text NOT NULL,
	"privacy_consent_at" timestamp with time zone NOT NULL,
	"locale" "locale" NOT NULL,
	"status" "message_status" DEFAULT 'new' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "event_registrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone,
	"event_id" text NOT NULL,
	"event_slug" text NOT NULL,
	"full_name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"group_size" integer DEFAULT 1 NOT NULL,
	"organization" text,
	"age_range" "age_range" NOT NULL,
	"guardian_consent" boolean DEFAULT false NOT NULL,
	"whatsapp_opt_in" boolean DEFAULT false NOT NULL,
	"privacy_consent_at" timestamp with time zone NOT NULL,
	"locale" "locale" NOT NULL,
	"status" "registration_status" DEFAULT 'registered' NOT NULL,
	CONSTRAINT "event_registrations_event_phone_unique" UNIQUE("event_id","phone")
);
--> statement-breakpoint
CREATE TABLE "instagram_tokens" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"access_token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "newsletter_subscribers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone,
	"email" text NOT NULL,
	"locale" "locale" NOT NULL,
	"status" "subscriber_status" DEFAULT 'pending' NOT NULL,
	"confirm_token_hash" text,
	"unsubscribe_token_hash" text NOT NULL,
	"confirmed_at" timestamp with time zone,
	CONSTRAINT "newsletter_subscribers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "partnership_inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone,
	"organization_name" text NOT NULL,
	"contact_name" text NOT NULL,
	"role" text,
	"email" text NOT NULL,
	"phone" text,
	"org_type" "org_type" NOT NULL,
	"interests" text[] NOT NULL,
	"message" text NOT NULL,
	"privacy_consent_at" timestamp with time zone NOT NULL,
	"locale" "locale" NOT NULL,
	"status" "inquiry_status" DEFAULT 'new' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"count" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "volunteers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone,
	"full_name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"age_range" "age_range" NOT NULL,
	"guardian_name" text,
	"guardian_phone" text,
	"region" text NOT NULL,
	"institution" text,
	"interests" text[] NOT NULL,
	"availability" text[] NOT NULL,
	"skills" text,
	"how_heard" text,
	"whatsapp_opt_in" boolean DEFAULT false NOT NULL,
	"privacy_consent_at" timestamp with time zone NOT NULL,
	"locale" "locale" NOT NULL,
	"status" "volunteer_status" DEFAULT 'new' NOT NULL,
	CONSTRAINT "volunteers_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
CREATE INDEX "contact_messages_status_idx" ON "contact_messages" USING btree ("status");--> statement-breakpoint
CREATE INDEX "event_registrations_event_status_idx" ON "event_registrations" USING btree ("event_id","status");--> statement-breakpoint
CREATE INDEX "volunteers_created_at_idx" ON "volunteers" USING btree ("created_at");