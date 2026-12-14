import { MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CalendarButtons } from "@/components/sections/calendar-buttons";
import { Countdown } from "@/components/sections/countdown";
import { Section, SectionHeading } from "@/components/layout/section";
import { ArrowLink } from "@/components/sections/page-sections";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getEvents } from "@/lib/content";
import { getSeatsTaken } from "@/lib/db/registrations";
import { eventTypeKey, pickNextEvent, seatsLeft } from "@/lib/events/status";
import { absoluteUrl } from "@/lib/seo/json-ld";
import { formatDateTime, formatDayMonth } from "@/lib/utils";

/**
 * Home S7 (SPEC §8.1): the next event open for registration, cleanups first.
 * With nothing scheduled it invites people to the newsletter instead.
 */
export async function NextEventCard({ locale }: { locale: Locale }) {
  const [t, events] = await Promise.all([getTranslations(), getEvents(locale)]);
  const event = pickNextEvent(events);

  if (!event) {
    return (
      <Section tone="leaf">
        <div className="max-w-2xl">
          <h2 className="type-h2 text-forest-900">
            {t("Home.NextEvent.emptyTitle")}
          </h2>
          <p className="mt-3 type-body-lg text-ink-600">
            {t("Home.NextEvent.emptyText")}
          </p>
          <Button asChild className="mt-6">
            <a href="#newsletter">{t("Home.NextEvent.notify")}</a>
          </Button>
        </div>
      </Section>
    );
  }

  const left = seatsLeft(
    event.capacity,
    (await getSeatsTaken([event._id])).get(event._id) ?? 0,
  );
  const { day, month } = formatDayMonth(event.startDateTime, locale);
  const href = `/events/${event.slug}`;
  const place = [event.locationName, event.region].filter(Boolean).join(" · ");

  return (
    <Section tone="leaf">
      <SectionHeading
        tone="leaf"
        eyebrow={t("Home.NextEvent.eyebrow")}
        title={t("Home.NextEvent.title")}
      />
      <article className="flex flex-col gap-6 rounded-md bg-white p-6 shadow-card md:flex-row md:items-center md:gap-8 md:p-8">
        <time
          dateTime={event.startDateTime}
          className="flex size-20 shrink-0 flex-col items-center justify-center rounded-sm bg-sun-400 text-ink-900"
        >
          <span className="font-display text-3xl leading-none font-extrabold">
            {day}
          </span>
          <span className="mt-1 type-eyebrow">{month}</span>
        </time>
        <div className="min-w-0 flex-1">
          <Badge variant="water">
            {t(`Events.types.${eventTypeKey(event.type)}`)}
          </Badge>
          <h3 className="mt-2 type-h3 text-forest-900">
            <Link href={href} className="underline-offset-4 hover:underline">
              {event.title}
            </Link>
          </h3>
          <p className="mt-1 text-ink-600">
            {formatDateTime(event.startDateTime, locale)}
          </p>
          {place && (
            <p className="mt-1 flex items-center gap-1 text-ink-600">
              <MapPin
                aria-hidden
                strokeWidth={1.75}
                className="size-4 shrink-0"
              />
              {place}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
            {left !== null && (
              <p className="type-small font-bold text-forest-900">
                {t("Events.seatsLeft", { count: left })}
              </p>
            )}
            <Countdown start={event.startDateTime} />
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-4">
          <Button asChild size="lg">
            <Link href={`${href}#register`}>
              {t("Home.NextEvent.register")}
            </Link>
          </Button>
          <CalendarButtons
            slug={event.slug ?? ""}
            locale={locale}
            event={{
              id: event._id,
              title: event.title ?? "",
              description: event.summary,
              location: place,
              startDateTime: event.startDateTime,
              endDateTime: event.endDateTime,
              url: absoluteUrl(getPathname({ href, locale })),
            }}
          />
        </div>
      </article>
      <ArrowLink href="/events">{t("Home.NextEvent.allEvents")}</ArrowLink>
    </Section>
  );
}
