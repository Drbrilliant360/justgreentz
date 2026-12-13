import { FileText, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Section, SectionHeading } from "@/components/layout/section";
import { ActivityMap } from "@/components/media/activity-map";
import { BeforeAfterSlider } from "@/components/media/before-after-slider";
import { CmsImage } from "@/components/media/cms-image";
import { PageHero } from "@/components/sections/hero";
import {
  ImpactCounters,
  publishableStats,
} from "@/components/sections/impact-counters";
import { CtaBand, Timeline } from "@/components/sections/page-sections";
import { toLocale } from "@/i18n/locale";
import { getImpactPage } from "@/lib/content";
import { localReports, pageHeroPhotos, photos } from "@/lib/constants/photos";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";
import { ctaBandPhotos, naturePhotos } from "@/lib/constants/nature-photos";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.impact" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: "/impact",
    locale,
  });
}

const formatSize = (bytes: number | null) =>
  bytes ? `${(bytes / 1_048_576).toFixed(1)} MB` : null;

export default async function ImpactPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, data] = await Promise.all([
    getTranslations(),
    getImpactPage(locale),
  ]);

  const stats = publishableStats(data?.stats);
  const locations = (data?.locations ?? []).flatMap((location) =>
    location.name &&
    typeof location.lat === "number" &&
    typeof location.lng === "number"
      ? [
          {
            ...location,
            name: location.name,
            lat: location.lat,
            lng: location.lng,
          },
        ]
      : [],
  );
  const pairs = (data?.beforeAfter ?? []).filter((pair) => pair.title);
  const cmsReports = (data?.reports ?? []).filter(
    (report) => report.title && report.url,
  );
  // Until a report is uploaded in the CMS, offer the copies stored with the site.
  const reports =
    cmsReports.length > 0
      ? cmsReports.map((report) => ({ ...report, url: `${report.url}?dl=` }))
      : localReports.map((report) => ({
          _id: report.id,
          title: t(`Impact.localReports.${report.id}.title`),
          description: t(`Impact.localReports.${report.id}.description`),
          year: report.year,
          url: report.url,
          size: report.size,
        }));
  const milestones = data?.about?.milestones ?? [];
  const regions = [
    ...new Set(locations.map((location) => location.region ?? "")),
  ];

  return (
    <>
      <PageHero
        image={photos[pageHeroPhotos.impact]}
        title={t("Pages.impact.title")}
        lede={t("Pages.impact.lede")}
      />

      <Section tone="forest">
        <SectionHeading tone="forest" title={t("Impact.numbers")} />
        {stats.length > 0 ? (
          <ImpactCounters
            stats={stats}
            locale={locale}
            asOf={(date) => t("Common.asOf", { date })}
          />
        ) : (
          <p className="max-w-[68ch] type-body-lg text-mist-300">
            {t("Impact.empty")}
          </p>
        )}
      </Section>

      {locations.length > 0 && (
        <Section>
          <SectionHeading title={t("Impact.mapTitle")} />
          <ActivityMap
            labels={{
              map: t("Impact.mapLabel"),
              loading: t("Impact.mapLoading"),
            }}
            locations={locations.map((location) => ({
              id: location._id,
              name: location.name,
              lat: location.lat,
              lng: location.lng,
              meta: [
                location.region,
                location.date && formatDate(location.date, locale),
              ]
                .filter(Boolean)
                .join(" · "),
              program:
                location.program?.title && location.program.slug
                  ? {
                      title: location.program.title,
                      href: `/our-work/${location.program.slug}`,
                    }
                  : undefined,
            }))}
          />
          <h3 className="mt-10 mb-4 type-h3 text-forest-900">
            {t("Impact.listTitle")}
          </h3>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {regions.map((region) => (
              <div key={region}>
                <h4 className="mb-2 type-eyebrow text-ink-600">{region}</h4>
                <ul className="space-y-2">
                  {locations
                    .filter((location) => (location.region ?? "") === region)
                    .map((location) => (
                      <li
                        key={location._id}
                        className="flex gap-2 text-ink-900"
                      >
                        <MapPin
                          aria-hidden
                          strokeWidth={1.75}
                          className="mt-1 size-5 shrink-0 text-leaf-700"
                        />
                        <span>
                          {location.name}
                          {location.date && (
                            <span className="text-ink-600">
                              {" "}
                              · {formatDate(location.date, locale)}
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {pairs.length > 0 && (
        <Section tone="sand-alt">
          <SectionHeading tone="sand-alt" title={t("Impact.beforeAfter")} />
          <ul className="grid gap-8 md:grid-cols-2">
            {pairs.map((pair) => (
              <li key={pair._id}>
                <BeforeAfterSlider
                  labels={{
                    slider: `${t("Media.beforeAfterLabel")}: ${pair.title}`,
                    before: t("Media.before"),
                    after: t("Media.after"),
                  }}
                  before={
                    <CmsImage
                      image={pair.before}
                      placeholderLabel={t("Media.before")}
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="h-full"
                    />
                  }
                  after={
                    <CmsImage
                      image={pair.after}
                      placeholderLabel={t("Media.after")}
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="h-full"
                    />
                  }
                />
                <h3 className="mt-4 type-h4 text-forest-900">{pair.title}</h3>
                <p className="type-small text-ink-600">
                  {[pair.location, pair.date && formatDate(pair.date, locale)]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {milestones.length > 0 && (
        <Section>
          <SectionHeading title={t("About.milestones")} />
          <Timeline milestones={milestones} locale={locale} />
        </Section>
      )}

      {reports.length > 0 && (
        <Section tone="sand-alt">
          <SectionHeading tone="sand-alt" title={t("Impact.reports")} />
          <ul className="grid gap-4 md:grid-cols-2">
            {reports.map((report) => (
              <li
                key={report._id}
                className="flex items-start gap-4 rounded-md bg-white p-5 shadow-card"
              >
                <FileText
                  aria-hidden
                  strokeWidth={1.75}
                  className="mt-1 size-6 shrink-0 text-leaf-700"
                />
                <div>
                  <h3 className="type-h4 text-forest-900">{report.title}</h3>
                  <p className="type-small text-ink-600">
                    {[report.year, formatSize(report.size)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {report.description && (
                    <p className="mt-2 text-ink-600">{report.description}</p>
                  )}
                  <a
                    href={report.url}
                    download
                    className="mt-2 inline-flex min-h-11 items-center font-bold text-leaf-700 underline underline-offset-4 hover:text-forest-900"
                  >
                    {t("Impact.download")}
                    <span className="sr-only">: {report.title}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <CtaBand
        title={t("About.ctaTitle")}
        text={t("About.ctaText")}
        cta={t("About.ctaButton")}
        href="/get-involved"
        image={naturePhotos[ctaBandPhotos.impact]}
      />
    </>
  );
}
