import { HandHeart, Handshake, Users } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ActionCard } from "@/components/cards/cards";
import { Section, SectionHeading } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { FaqSection } from "@/components/sections/page-sections";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { getFaqs, getSiteSettings } from "@/lib/content";
import { joinCleanupHref } from "@/lib/constants/navigation";
import { pageHeroPhotos, photos } from "@/lib/constants/photos";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Pages.getInvolved" });
  return pageMetadata({
    title: t("title"),
    description: t("lede"),
    path: "/get-involved",
    locale,
  });
}

export default async function GetInvolvedPage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, settings, faqs] = await Promise.all([
    getTranslations(),
    getSiteSettings(locale),
    getFaqs(locale, "get-involved"),
  ]);
  const roles = (settings?.volunteerRoles ?? []).filter((role) => role.title);

  return (
    <>
      <PageHero
        image={photos[pageHeroPhotos.getInvolved]}
        title={t("Pages.getInvolved.title")}
        lede={t("Pages.getInvolved.lede")}
      />

      <Section tone="leaf">
        <h2 className="sr-only">{t("Home.GetInvolved.title")}</h2>
        <ul className="grid gap-6 md:gap-8 lg:grid-cols-3">
          <li>
            <ActionCard
              icon={HandHeart}
              href="/get-involved/volunteer"
              title={t("Home.GetInvolved.volunteer.title")}
              text={t("Home.GetInvolved.volunteer.text")}
            />
          </li>
          <li>
            <ActionCard
              icon={Users}
              href={joinCleanupHref}
              title={t("Home.GetInvolved.cleanup.title")}
              text={t("Home.GetInvolved.cleanup.text")}
            />
          </li>
          <li>
            <ActionCard
              icon={Handshake}
              href="/get-involved/partner"
              title={t("Home.GetInvolved.partner.title")}
              text={t("Home.GetInvolved.partner.text")}
            />
          </li>
        </ul>
      </Section>

      {roles.length > 0 && (
        <Section>
          <SectionHeading title={t("GetInvolved.rolesTitle")} />
          <ul className="grid gap-6 md:grid-cols-2">
            {roles.map((role) => (
              <li
                key={role._key}
                className="rounded-md bg-white p-6 shadow-card"
              >
                <h3 className="type-h4 text-forest-900">{role.title}</h3>
                {role.text && <p className="mt-1 text-ink-600">{role.text}</p>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section tone="sand-alt">
        <SectionHeading
          tone="sand-alt"
          title={t("GetInvolved.schoolsTitle")}
          lede={t("GetInvolved.schoolsText")}
          className="mb-6 md:mb-8"
        />
        <Button asChild>
          <Link
            href={{ pathname: "/contact", query: { subject: "school-visit" } }}
          >
            {t("GetInvolved.schoolsCta")}
          </Link>
        </Button>
      </Section>

      <FaqSection
        faqs={faqs}
        title={t("GetInvolved.faq")}
        locale={locale}
        linkCardLabel={t("News.linkCard")}
      />
    </>
  );
}
