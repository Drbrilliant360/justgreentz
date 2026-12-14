import { CalendarDays, ExternalLink, MapPin, Users } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CalendarButtons } from "@/components/sections/calendar-buttons";
import { EventRegistrationForm } from "@/components/forms/event-registration-form";
import { FormStatus } from "@/components/forms/form-field";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container } from "@/components/layout/container";
import { Section, SectionHeading } from "@/components/layout/section";
import { CmsImage } from "@/components/media/cms-image";
import { LeafFrame } from "@/components/media/leaf-frame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hasRichText, RichText } from "@/components/utility/rich-text";
import { ShareButtons } from "@/components/utility/share-buttons";
import { getPathname, Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { routing } from "@/i18n/routing";
import { getEvent, getSiteSettings, getSlugs } from "@/lib/content";
import { getSeatsTaken } from "@/lib/db/registrations";
import {
  eventTypeKey,
  isPastEvent,
  registrationState,
  seatsLeft,
} from "@/lib/events/status";
import { urlFor } from "@/lib/sanity/image";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  eventJsonLd,
  JsonLd,
} from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatDateTime, formatDateTimeRange } from "@/lib/utils";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Seats left and "registration closed" depend on time and on the database, so the
// page is refreshed at least every minute (and at once after each registration).
export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getSlugs("event");
  return routing.locales.flatMap((locale) =>
    slugs.map(({ slug }) => ({ locale, slug: slug ?? "" })),
  );
}

const coverUrl = (asset: { _ref: string } | null | undefined) =>
  asset ? urlFor({ asset }).width(1200).height(630).fit("crop").url() : null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = toLocale(rawLocale);
  const event = await getEvent(locale, slug);
  if (!event?.title) return {};
  return pageMetadata({
    title: event.seo?.title ?? event.title,
    description: event.seo?.description ?? event.summary,
    path: `/events/${slug}`,
    locale,
    image: coverUrl(event.seo?.ogImage ?? event.image?.asset),
  });
}

const externalLink =
  "inline-flex min-h-11 items-center gap-1.5 font-bold text-leaf-700 underline underline-offset-4 hover:text-forest-900";

export default async function EventPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = toLocale(rawLocale);
  setRequestLocale(locale);
  const [t, event, settings] = await Promise.all([
    getTranslations(),
    getEvent(locale, slug),
    getSiteSettings(locale),
  ]);
  if (!event?.title || !event.startDateTime) notFound();
  const { title, startDateTime } = event;
  const timing = { ...event, startDateTime };

  const past = isPastEvent(timing);
  const state = registrationState(timing);
  const taken = past
    ? 0
    : ((await getSeatsTaken([event._id])).get(event._id) ?? 0);
  const left = past ? null : seatsLeft(event.capacity, taken);
  const path = getPathname({ href: `/events/${slug}`, locale });
  const url = absoluteUrl(path);
  const place = [event.locationName, event.address].filter(Boolean).join(", ");
  const hasPoint =
    typeof event.lat === "number" && typeof event.lng === "number";
  const when = formatDateTimeRange(startDateTime, event.endDateTime, locale);
  const calendarEvent = {
    id: event._id,
    title,
    description: event.summary,
    location: place,
    startDateTime,
    endDateTime: event.endDateTime,
    url,
    lat: event.lat,
    lng: event.lng,
  };
  const whatToBring = (event.whatToBring ?? []).filter((item) => item.text);
  const gallery = (event.gallery ?? []).filter((item) => item.asset);
  const shareLabels = {
    title: t("News.share"),
    whatsapp: t("News.shareOn", { network: "WhatsApp" }),
    facebook: t("News.shareOn", { network: "Facebook" }),
    x: t("News.shareOn", { network: "X" }),
    copy: t("News.copy"),
    copied: t("News.copied"),
  };
  const share = (
    <ShareButtons
      url={url}
      text={t("Events.detail.shareText", { title })}
      labels={shareLabels}
    />
  );
  const calendar = (
    <CalendarButtons event={calendarEvent} slug={slug} locale={locale} />
  );
  const factLabel = "flex items-center gap-2 type-eyebrow text-ink-600";
  const facts = (
    <dl className="space-y-4">
      <div>
        <dt className={factLabel}>
          <CalendarDays
            aria-hidden
            strokeWidth={1.75}
            className="size-5 shrink-0 text-leaf-700"
          />
          {t("Events.detail.when")}
        </dt>
        <dd className="mt-1 pl-7 font-bold text-ink-900">
          <time dateTime={startDateTime}>{when}</time>
        </dd>
      </div>
      {place && (
        <div>
          <dt className={factLabel}>
            <MapPin
              aria-hidden
              strokeWidth={1.75}
              className="size-5 shrink-0 text-leaf-700"
            />
            {t("Events.detail.where")}
          </dt>
          <dd className="mt-1 pl-7 font-bold text-ink-900">
            {place}
            {event.region && (
              <span className="block font-medium text-ink-600">
                {event.region}
              </span>
            )}
          </dd>
        </div>
      )}
    </dl>
  );
  const closedMessage = past
    ? t("Events.detail.past")
    : state === "open"
      ? null
      : t(`Events.detail.${state}`);

  return (
    <>
      <JsonLd
        data={eventJsonLd({
          title,
          description: event.summary,
          path,
          image: coverUrl(event.image?.asset),
          startDateTime,
          endDateTime: event.endDateTime,
          locationName: event.locationName,
          address: event.address,
          region: event.region,
          lat: event.lat,
          lng: event.lng,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("Header.nav.home"), path: "/" },
          { name: t("Header.nav.events"), path: "/events" },
          { name: title, path: `/events/${slug}` },
        ])}
      />
      <article>
        <Container className="pt-8 pb-16 md:pt-12 md:pb-24">
          <Breadcrumbs
            label={t("Common.breadcrumbs")}
            items={[
              { label: t("Header.nav.home"), href: "/" },
              { label: t("Header.nav.events"), href: "/events" },
              { label: title },
            ]}
          />
          <header className="mt-6 max-w-3xl">
            <Badge variant="water">
              {t(`Events.types.${eventTypeKey(event.type)}`)}
            </Badge>
            <h1 className="mt-4 type-h1 text-forest-900">{title}</h1>
            {event.summary && (
              <p className="mt-4 type-body-lg text-ink-600">{event.summary}</p>
            )}
          </header>

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
            <div className="min-w-0 space-y-10">
              <LeafFrame>
                <CmsImage
                  image={event.image}
                  placeholderLabel={title}
                  ratio="16/9"
                  sizes="(min-width: 1024px) 760px, 100vw"
                  priority
                />
              </LeafFrame>

              {hasRichText(event.description) && (
                <section>
                  <h2 className="mb-4 type-h2 text-forest-900">
                    {t("Events.detail.about")}
                  </h2>
                  <RichText
                    value={event.description}
                    locale={locale}
                    linkCardLabel={t("News.linkCard")}
                  />
                </section>
              )}

              {!past && event.meetingPoint && (
                <section>
                  <h2 className="mb-2 type-h3 text-forest-900">
                    {t("Events.detail.meetingPoint")}
                  </h2>
                  <p className="max-w-[68ch] type-body-lg whitespace-pre-line text-ink-900">
                    {event.meetingPoint}
                  </p>
                </section>
              )}

              {!past && whatToBring.length > 0 && (
                <section>
                  <h2 className="mb-2 type-h3 text-forest-900">
                    {t("Events.detail.whatToBring")}
                  </h2>
                  <ul className="list-disc space-y-1 pl-6 type-body-lg text-ink-900">
                    {whatToBring.map((item) => (
                      <li key={item._key}>{item.text}</li>
                    ))}
                  </ul>
                </section>
              )}

              {hasPoint && (
                <section>
                  <h2 className="mb-2 type-h3 text-forest-900">
                    {t("Events.detail.map")}
                  </h2>
                  <ul className="flex flex-wrap gap-x-6">
                    <li>
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${event.lat}&mlon=${event.lng}#map=16/${event.lat}/${event.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={externalLink}
                      >
                        {t("Events.detail.openOsm")}
                        <ExternalLink
                          aria-hidden
                          strokeWidth={1.75}
                          className="size-4"
                        />
                        <span className="sr-only">
                          ({t("Common.externalLink")})
                        </span>
                      </a>
                    </li>
                    <li>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${event.lat},${event.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={externalLink}
                      >
                        {t("Events.detail.openGoogle")}
                        <ExternalLink
                          aria-hidden
                          strokeWidth={1.75}
                          className="size-4"
                        />
                        <span className="sr-only">
                          ({t("Common.externalLink")})
                        </span>
                      </a>
                    </li>
                  </ul>
                </section>
              )}

              {past && hasRichText(event.recap) && (
                <section>
                  <h2 className="mb-4 type-h2 text-forest-900">
                    {t("Events.detail.recap")}
                  </h2>
                  <RichText
                    value={event.recap}
                    locale={locale}
                    linkCardLabel={t("News.linkCard")}
                  />
                </section>
              )}

              {past && gallery.length > 0 && (
                <section>
                  <h2 className="mb-4 type-h2 text-forest-900">
                    {t("Events.detail.gallery")}
                  </h2>
                  <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {gallery.map((image) => (
                      <li key={image._key}>
                        <CmsImage
                          image={image}
                          placeholderLabel={title}
                          ratio="1/1"
                          sizes="(min-width: 768px) 250px, 50vw"
                          className="rounded-md"
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section>
                <h2 className="mb-2 type-h3 text-forest-900">
                  {t("Events.detail.organiser")}
                </h2>
                <ul className="flex flex-wrap gap-x-6">
                  {settings?.phone && (
                    <li>
                      <a
                        href={`tel:${settings.phone.replace(/\s/g, "")}`}
                        className={externalLink}
                      >
                        {settings.phone}
                      </a>
                    </li>
                  )}
                  {settings?.email && (
                    <li>
                      <a
                        href={`mailto:${settings.email}`}
                        className={externalLink}
                      >
                        {settings.email}
                      </a>
                    </li>
                  )}
                  <li>
                    <Link href="/contact" className={externalLink}>
                      {t("Footer.contactUs")}
                    </Link>
                  </li>
                </ul>
              </section>
            </div>

            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              <div className="space-y-6 rounded-md bg-white p-6 shadow-card">
                {facts}
                {left !== null && state === "open" && (
                  <p className="flex items-center gap-2 font-bold text-forest-900">
                    <Users
                      aria-hidden
                      strokeWidth={1.75}
                      className="size-5 shrink-0 text-leaf-700"
                    />
                    <span data-testid="seats-left">
                      {t("Events.seatsLeft", { count: left })}
                    </span>
                  </p>
                )}
                {closedMessage ? (
                  <p className="font-bold text-ink-900">{closedMessage}</p>
                ) : (
                  <>
                    {event.registrationDeadline && (
                      <p className="type-small text-ink-600">
                        {t("Events.detail.deadlineNote", {
                          date: formatDateTime(
                            event.registrationDeadline,
                            locale,
                          ),
                        })}
                      </p>
                    )}
                    <Button asChild size="lg" className="w-full">
                      <a href="#register">{t("Events.detail.register")}</a>
                    </Button>
                  </>
                )}
              </div>
              {!past && calendar}
              {share}
            </aside>
          </div>
        </Container>

        {/* Mobile: the Register action stays within thumb reach while reading. */}
        {!closedMessage && (
          <div className="sticky bottom-0 z-30 border-t border-sand-200 bg-sand-50 p-3 lg:hidden">
            <Button asChild size="lg" className="w-full">
              <a href="#register">{t("Events.detail.register")}</a>
            </Button>
          </div>
        )}
      </article>

      {!closedMessage && (
        <Section id="register" className="border-t border-sand-200">
          <SectionHeading title={t("Events.detail.registerTitle")} />
          {left === 0 && (
            <div className="mb-8 max-w-2xl">
              <FormStatus variant="success" title={t("Events.detail.full")} />
            </div>
          )}
          <EventRegistrationForm
            eventId={event._id}
            summary={<div className="mt-4">{facts}</div>}
            afterSuccess={
              <div className="max-w-2xl space-y-6">
                {calendar}
                {share}
              </div>
            }
          />
        </Section>
      )}
    </>
  );
}
