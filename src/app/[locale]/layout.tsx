import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import { ViewTransition, type ReactNode } from "react";
import { Analytics } from "@/components/analytics/analytics";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { NavigationProgress } from "@/components/layout/navigation-progress";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { toLocale } from "@/i18n/locale";
import { routing } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";
import { env } from "@/lib/env";
import { JsonLd, ngoJsonLd } from "@/lib/seo/json-ld";
import { site } from "@/lib/constants/site";
import "../globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-bricolage",
});
const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-manrope",
});

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#0f3d2e" };

export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: { default: t("defaultTitle"), template: `%s · ${site.name}` },
    description: t("description"),
    openGraph: {
      siteName: site.name,
      locale: locale === "sw" ? "sw_TZ" : "en_GB",
      type: "website",
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([
    getTranslations("Common"),
    getSiteSettings(locale),
  ]);
  const bar = settings?.announcementBar;

  return (
    <html lang={locale} className={`${bricolage.variable} ${manrope.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only z-50 rounded-sm bg-forest-900 px-4 py-3 font-bold text-sand-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            {t("skipToContent")}
          </a>
          <NavigationProgress label={t("loadingPage")} />
          {bar?.enabled && bar.text && (
            <AnnouncementBar
              text={bar.text}
              href={bar.link ?? undefined}
              dismissLabel={t("dismiss")}
            />
          )}
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {/* Short cross-fade of the page content when moving between pages. */}
            <ViewTransition>{children}</ViewTransition>
          </main>
          <SiteFooter settings={settings} />
          <WhatsAppButton
            number={settings?.whatsappNumber}
            prefill={settings?.whatsappPrefillText}
          />
          <JsonLd data={ngoJsonLd(settings)} />
          <Analytics enabled={process.env.VERCEL === "1"} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
