import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Section, SectionHeading } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { VolunteerForm } from "@/components/forms/volunteer-form";
import { toLocale } from "@/i18n/locale";
import { getPrograms, getSiteSettings } from "@/lib/content";
import { pageHeroPhotos, photos } from "@/lib/constants/photos";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };
const PATH = "/get-involved/volunteer";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.volunteer" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: PATH,
    locale,
  });
}

export default async function VolunteerPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, programs, settings] = await Promise.all([
    getTranslations(),
    getPrograms(locale),
    getSiteSettings(locale),
  ]);
  const steps = [
    t("GetInvolved.steps.one"),
    t("GetInvolved.steps.two"),
    t("GetInvolved.steps.three"),
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("Header.nav.home"), path: "/" },
          { name: t("Header.nav.getInvolved"), path: "/get-involved" },
          { name: t("Pages.volunteer.title"), path: PATH },
        ])}
      />
      <PageHero
        image={photos[pageHeroPhotos.volunteer]}
        title={t("Pages.volunteer.title")}
        lede={t("Pages.volunteer.lede")}
      >
        <Breadcrumbs
          onDark
          label={t("Common.breadcrumbs")}
          items={[
            { label: t("Header.nav.home"), href: "/" },
            { label: t("Header.nav.getInvolved"), href: "/get-involved" },
            { label: t("Pages.volunteer.title") },
          ]}
        />
      </PageHero>
      <Section>
        <SectionHeading title={t("GetInvolved.stepsTitle")} />
        <ol className="mb-12 grid gap-3 md:grid-cols-3 md:gap-6">
          {steps.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-4 rounded-md bg-white p-4 shadow-card md:block md:p-6"
            >
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-leaf-100 font-display font-bold text-forest-900"
              >
                {index + 1}
              </span>
              <p className="type-h4 text-forest-900 md:mt-4">{step}</p>
            </li>
          ))}
        </ol>
        <h2 className="mb-6 type-h2 text-forest-900">
          {t("Volunteer.formTitle")}
        </h2>
        <VolunteerForm
          programs={(programs ?? []).flatMap((program) =>
            program.slug && program.title
              ? [{ value: program.slug, label: program.title }]
              : [],
          )}
          whatsappGroupUrl={settings?.volunteerWhatsappGroupUrl}
        />
      </Section>
    </>
  );
}
