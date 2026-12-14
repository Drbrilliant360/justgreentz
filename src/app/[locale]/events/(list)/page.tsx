import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EventList } from "@/components/sections/event-list";
import { FormField } from "@/components/forms/form-field";
import { Pagination } from "@/components/layout/pagination";
import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { pageHeroPhotos, photos } from "@/lib/constants/photos";
import { regions } from "@/lib/constants/regions";
import { getEvents } from "@/lib/content";
import { getSeatsTaken } from "@/lib/db/registrations";
import { eventTypeKey, eventTypes, selectEvents } from "@/lib/events/status";
import { pageMetadata } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    when?: string;
    type?: string;
    region?: string;
    page?: string;
  }>;
};

const PER_PAGE = 12;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.events" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: "/events",
    locale,
  });
}

export default async function EventsPage({ params, searchParams }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const query = await searchParams;
  const [t, all] = await Promise.all([getTranslations(), getEvents(locale)]);

  const when = query.when === "past" ? "past" : "upcoming";
  const type = eventTypes.find((value) => value === query.type) ?? null;
  const region = regions.find((value) => value === query.region) ?? null;
  const filtered = selectEvents(all, { when, type, region });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = Math.min(
    Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1),
    pageCount,
  );
  const events = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const seatsTaken =
    when === "upcoming"
      ? await getSeatsTaken(events.map((event) => event._id))
      : new Map<string, number>();

  const hrefFor = (target: number, targetWhen: "upcoming" | "past" = when) => {
    const search = new URLSearchParams();
    if (targetWhen === "past") search.set("when", "past");
    if (type) search.set("type", type);
    if (region) search.set("region", region);
    if (target > 1) search.set("page", String(target));
    const suffix = search.toString();
    return suffix ? `/events?${suffix}` : "/events";
  };

  return (
    <>
      <PageHero
        image={photos[pageHeroPhotos.events]}
        title={t("Pages.events.title")}
        lede={t("Pages.events.lede")}
      />
      <Section>
        <nav aria-label={t("Events.tabs.label")} className="mb-8">
          <ul className="flex gap-2">
            {(["upcoming", "past"] as const).map((tab) => (
              <li key={tab}>
                <Link
                  href={hrefFor(1, tab)}
                  aria-current={when === tab ? "true" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-pill border border-forest-900 px-5 text-sm font-bold",
                    when === tab
                      ? "bg-forest-900 text-sand-50"
                      : "text-forest-900 hover:bg-leaf-100",
                  )}
                >
                  {t(`Events.tabs.${tab}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* A plain GET form: filters work without JavaScript and give shareable URLs. */}
        <form
          method="get"
          aria-label={t("Events.filter.label")}
          className="mb-10 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"
        >
          {when === "past" && <input type="hidden" name="when" value="past" />}
          <FormField
            id="filter-type"
            label={t("Events.filter.type")}
            requiredLabel=""
          >
            <Select id="filter-type" name="type" defaultValue={type ?? ""}>
              <option value="">{t("Events.filter.allTypes")}</option>
              {eventTypes.map((value) => (
                <option key={value} value={value}>
                  {t(`Events.types.${eventTypeKey(value)}`)}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            id="filter-region"
            label={t("Events.filter.region")}
            requiredLabel=""
          >
            <Select
              id="filter-region"
              name="region"
              defaultValue={region ?? ""}
            >
              <option value="">{t("Events.filter.allRegions")}</option>
              {regions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </FormField>
          <Button type="submit" variant="secondary">
            {t("Events.filter.apply")}
          </Button>
        </form>

        <h2 className="sr-only">{t(`Events.tabs.${when}`)}</h2>
        {events.length > 0 ? (
          <EventList events={events} seatsTaken={seatsTaken} locale={locale} />
        ) : (
          <p className="type-body-lg text-ink-600">
            {t(when === "past" ? "Events.emptyPast" : "Events.emptyUpcoming")}
          </p>
        )}

        <div className="mt-12">
          <Pagination
            page={page}
            pageCount={pageCount}
            hrefFor={(target) => hrefFor(target)}
            labels={{
              nav: t("Common.pagination"),
              previous: t("Common.previous"),
              next: t("Common.next"),
              page: (target) => t("Common.page", { page: target }),
            }}
          />
        </div>
      </Section>
    </>
  );
}
