import {
  Building2,
  GraduationCap,
  Hospital,
  School,
  Store,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Section, SectionHeading } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { CtaBand } from "@/components/sections/page-sections";
import {
  ProgramsGrid,
  publishablePrograms,
} from "@/components/sections/programs-grid";
import { toLocale } from "@/i18n/locale";
import { getPrograms } from "@/lib/content";
import { pageHeroPhotos, photos } from "@/lib/constants/photos";
import { getProgramPhotos } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo/metadata";
import { ctaBandPhotos, naturePhotos } from "@/lib/constants/nature-photos";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.ourWork" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: "/our-work",
    locale,
  });
}

// Confirmed activity settings (SPEC §2.1).
const places = [
  { key: "schools", icon: School },
  { key: "universities", icon: GraduationCap },
  { key: "markets", icon: Store },
  { key: "hospitals", icon: Hospital },
  { key: "publicSpaces", icon: Building2 },
] as const;

export default async function OurWorkPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, all, programPhotos] = await Promise.all([
    getTranslations(),
    getPrograms(locale),
    getProgramPhotos(),
  ]);
  const programs = publishablePrograms(all);

  return (
    <>
      <PageHero
        image={photos[pageHeroPhotos.ourWork]}
        title={t("Pages.ourWork.title")}
        lede={t("Pages.ourWork.lede")}
      />
      {programs.length > 0 && (
        <Section>
          <SectionHeading title={t("OurWork.programs")} />
          <ProgramsGrid
            programs={programs}
            cta={t("Common.learnMore")}
            fallbacks={programPhotos}
          />
        </Section>
      )}
      <Section tone="sand-alt">
        <SectionHeading tone="sand-alt" title={t("OurWork.whereTitle")} />
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {places.map(({ key, icon: Icon }) => (
            <li
              key={key}
              className="flex flex-col items-start gap-3 rounded-md bg-white p-5 shadow-card"
            >
              <Icon
                aria-hidden
                strokeWidth={1.75}
                className="size-6 text-leaf-700"
              />
              <span className="type-h4 text-forest-900">
                {t(`OurWork.places.${key}`)}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand
        title={t("About.ctaTitle")}
        text={t("About.ctaText")}
        cta={t("About.ctaButton")}
        href="/get-involved"
        image={naturePhotos[ctaBandPhotos.ourWork]}
      />
    </>
  );
}
