import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PlaceholderImage } from "@/components/media/placeholder-image";
import { Hero } from "@/components/sections/hero";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { joinCleanupHref } from "@/lib/constants/navigation";
import { alternatesFor } from "@/lib/seo/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: alternatesFor("/", locale) };
}

/**
 * Home. Phase 1 ships the app shell with the hero only (draft copy from SPEC §8.1 S1);
 * sections S2–S11 arrive in Phase 3 once content comes from the CMS.
 */
export default async function HomePage({ params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = await getTranslations("Home.Hero");

  return (
    <Hero
      eyebrow={t("eyebrow")}
      title={t("title")}
      lede={t("lede")}
      badge={t("badge")}
      media={
        <PlaceholderImage
          label={t("imageLabel")}
          ratio="fill"
          tone="forest"
          className="justify-start pt-28"
        />
      }
      actions={
        <>
          <Button asChild size="lg" variant="onDark">
            <Link
              href={joinCleanupHref}
              data-analytics="cta_join_cleanup_click"
            >
              {t("primaryCta")}
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-sand-50 text-sand-50 hover:bg-sand-50 hover:text-forest-900"
          >
            <Link href="/our-work">{t("secondaryCta")}</Link>
          </Button>
        </>
      }
    />
  );
}
