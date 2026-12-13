import { Check } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Section, SectionHeading } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { PartnerForm } from "@/components/forms/partner-form";
import { toLocale } from "@/i18n/locale";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { pageHeroPhotos, photos } from "@/lib/constants/photos";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };
const PATH = "/get-involved/partner";
const types = [
  "events",
  "inKind",
  "expertise",
  "research",
  "media",
  "schools",
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.partner" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: PATH,
    locale,
  });
}

export default async function PartnerPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("Header.nav.home"), path: "/" },
          { name: t("Header.nav.getInvolved"), path: "/get-involved" },
          { name: t("Pages.partner.title"), path: PATH },
        ])}
      />
      <PageHero
        image={photos[pageHeroPhotos.partner]}
        title={t("Pages.partner.title")}
        lede={t("Pages.partner.lede")}
      >
        <Breadcrumbs
          onDark
          label={t("Common.breadcrumbs")}
          items={[
            { label: t("Header.nav.home"), href: "/" },
            { label: t("Header.nav.getInvolved"), href: "/get-involved" },
            { label: t("Pages.partner.title") },
          ]}
        />
      </PageHero>
      <Section>
        <SectionHeading title={t("GetInvolved.partnerTypesTitle")} />
        <ul className="mb-12 grid gap-4 md:grid-cols-2">
          {types.map((type) => (
            <li
              key={type}
              className="flex items-start gap-3 rounded-md bg-white p-5 shadow-card"
            >
              <Check
                aria-hidden
                strokeWidth={1.75}
                className="mt-0.5 size-6 shrink-0 text-leaf-700"
              />
              <span className="type-body-lg text-ink-900">
                {t(`GetInvolved.partnerTypes.${type}`)}
              </span>
            </li>
          ))}
        </ul>
        <h2 className="mb-6 type-h2 text-forest-900">
          {t("Partner.formTitle")}
        </h2>
        <PartnerForm />
      </Section>
    </>
  );
}
