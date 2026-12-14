import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { unsubscribeNewsletter } from "@/features/newsletter/actions";
import { FormStatus } from "@/components/forms/form-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/hero";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { toLocale } from "@/i18n/locale";
import { getDb } from "@/lib/db";
import { isUnsubscribeToken } from "@/lib/forms/newsletter";
import { naturePhotos, plainHeroPhotos } from "@/lib/constants/nature-photos";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    token?: string | string[];
    done?: string;
    error?: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({
    locale,
    namespace: "Newsletter.unsubscribe",
  });
  return { title: t("title"), robots: { index: false, follow: false } };
}

/**
 * Unsubscribe page linked from every newsletter email (SPEC §11.6). Opening the link
 * only shows a button; the change happens on POST, so email link scanners cannot
 * unsubscribe someone by accident.
 */
export default async function NewsletterUnsubscribePage({
  params,
  searchParams,
}: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const { token, done } = await searchParams;
  const [t, tConfirm, tCommon] = await Promise.all([
    getTranslations("Newsletter.unsubscribe"),
    getTranslations("Newsletter.confirm"),
    getTranslations("Common"),
  ]);

  const db = getDb();
  let valid = false;
  if (!done && db && typeof token === "string" && token.length <= 200) {
    try {
      valid = await isUnsubscribeToken(db, token);
    } catch {
      console.error("[newsletter] unsubscribe lookup failed");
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
          {done ? (
            <FormStatus variant="success" title={t("doneTitle")}>
              <p>{t("doneText")}</p>
            </FormStatus>
          ) : valid ? (
            <form action={unsubscribeNewsletter} className="space-y-6">
              <p className="type-body-lg text-ink-900">{t("prompt")}</p>
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="locale" value={locale} />
              <SubmitButton size="lg" pendingLabel={tCommon("working")}>
                {t("button")}
              </SubmitButton>
            </form>
          ) : (
            <FormStatus variant="error" title={t("invalidTitle")}>
              <p>{t("invalidText")}</p>
            </FormStatus>
          )}
          {(done || !valid) && (
            <Button asChild variant="secondary" className="mt-6">
              <Link href="/">{tConfirm("home")}</Link>
            </Button>
          )}
        </div>
      </Section>
    </>
  );
}
