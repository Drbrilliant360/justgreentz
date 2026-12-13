import { getTranslations, setRequestLocale } from "next-intl/server";
import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { toLocale } from "@/i18n/locale";
import { pageHeroPhotos, photos } from "@/lib/constants/photos";
import { alternatesFor } from "@/lib/seo/metadata";

export type StubKey = "events";
type Props = { params: Promise<{ locale: string }> };

/**
 * Temporary shell for main-navigation routes so the header, footer and language switch
 * can be exercised end to end. Only Events still uses it, until Phase 5.
 */
export function createStubPage(key: StubKey, path: string) {
  async function generateMetadata({ params }: Props) {
    const locale = toLocale((await params).locale);
    const t = await getTranslations({ locale, namespace: "Pages" });
    return {
      title: t(`${key}.title`),
      description: t(`${key}.lede`),
      alternates: alternatesFor(path, locale),
    };
  }

  async function StubPage({ params }: Props) {
    const locale = toLocale((await params).locale);
    setRequestLocale(locale);
    const t = await getTranslations("Pages");
    return (
      <>
        <PageHero
          image={photos[pageHeroPhotos[key]]}
          title={t(`${key}.title`)}
          lede={t(`${key}.lede`)}
        />
        <Section>
          <p className="max-w-[68ch] type-body-lg text-ink-600">
            {t("comingSoon")}
          </p>
        </Section>
      </>
    );
  }

  return { generateMetadata, StubPage };
}
