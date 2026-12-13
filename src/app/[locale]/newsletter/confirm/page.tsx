import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FormStatus } from "@/components/forms/form-field";
import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { getDb } from "@/lib/db";
import { confirmSubscription } from "@/lib/forms/newsletter";
import { naturePhotos, plainHeroPhotos } from "@/lib/constants/nature-photos";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Newsletter.confirm" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

/** Second step of double opt-in (SPEC §11.6): the emailed link lands here. */
export default async function NewsletterConfirmPage({
  params,
  searchParams,
}: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const { token } = await searchParams;
  const t = await getTranslations("Newsletter.confirm");

  const db = getDb();
  let confirmed = false;
  if (db && typeof token === "string" && token.length <= 200) {
    try {
      confirmed = await confirmSubscription(db, token);
    } catch {
      console.error("[newsletter] confirm failed");
    }
  }

  return (
    <>
      <PageHero
        title={t("title")}
        image={naturePhotos[plainHeroPhotos.newsletter]}
      />
      <Section>
        <div className="max-w-2xl">
          {confirmed ? (
            <FormStatus variant="success" title={t("successTitle")}>
              <p>{t("successText")}</p>
            </FormStatus>
          ) : (
            <FormStatus variant="error" title={t("invalidTitle")}>
              <p>{t("invalidText")}</p>
            </FormStatus>
          )}
          <Button asChild variant="secondary" className="mt-6">
            <Link href="/">{t("home")}</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}
