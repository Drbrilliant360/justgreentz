import { getTranslations, setRequestLocale } from "next-intl/server";
import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { hasRichText, RichText } from "@/components/utility/rich-text";
import { toLocale } from "@/i18n/locale";
import { naturePhotos, plainHeroPhotos } from "@/lib/constants/nature-photos";
import { getLegalPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ locale: string }> };

/** Privacy and Safeguarding share one layout; the text comes from the `legalPage` documents. */
export function createLegalPage(slug: "privacy" | "safeguarding") {
  async function generateMetadata({ params }: Props) {
    const locale = toLocale((await params).locale);
    const t = await getTranslations({ locale, namespace: `Pages.${slug}` });
    return pageMetadata({
      title: t("title"),
      description: t("lede"),
      path: `/${slug}`,
      locale,
    });
  }

  async function LegalPage({ params }: Props) {
    const locale = toLocale((await params).locale);
    setRequestLocale(locale);
    const [t, page] = await Promise.all([
      getTranslations(),
      getLegalPage(locale, slug),
    ]);

    return (
      <>
        <PageHero
          title={page?.title ?? t(`Pages.${slug}.title`)}
          lede={t(`Pages.${slug}.lede`)}
          image={naturePhotos[plainHeroPhotos.legal]}
        />
        <Section>
          {page?.lastUpdated && (
            <p className="mb-8 type-small text-ink-600">
              {t("Legal.lastUpdated", {
                date: formatDate(page.lastUpdated, locale),
              })}
            </p>
          )}
          {hasRichText(page?.body) ? (
            <RichText
              value={page?.body}
              locale={locale}
              linkCardLabel={t("News.linkCard")}
            />
          ) : (
            <p className="max-w-[68ch] type-body-lg text-ink-600">
              {t("Legal.pending")}
            </p>
          )}
        </Section>
      </>
    );
  }

  return { generateMetadata, LegalPage };
}
